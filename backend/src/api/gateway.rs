use axum::{
    extract::{ws::{Message, WebSocket}, State, WebSocketUpgrade},
    response::IntoResponse,
};
use futures::{SinkExt, StreamExt};
use mongodb::bson::{doc, DateTime};
use serde_json::json;
use uuid::Uuid;

use crate::auth::verify_token;
use crate::models::User;
use crate::AppState;

/// GET /ws — WebSocket upgrade endpoint (Gateway)
pub async fn ws_handler(
    ws: WebSocketUpgrade,
    State(state): State<AppState>,
) -> impl IntoResponse {
    ws.on_upgrade(|socket| handle_socket(socket, state))
}

async fn handle_socket(socket: WebSocket, state: AppState) {
    let (mut sender, mut receiver) = socket.split();

    let mut user_id = None;

    // Authenticate via first message
    if let Some(Ok(Message::Text(text))) = receiver.next().await {
        if let Ok(msg) = serde_json::from_str::<serde_json::Value>(&text) {
            if let Some(t) = msg.get("token").and_then(|v| v.as_str()) {
                if let Ok(claims) = verify_token(t) {
                    user_id = Some(claims.sub);
                }
            }
        }
    }

    let user_id = match user_id {
        Some(id) => id,
        None => {
            let _ = sender.send(Message::Text(
                json!({"type": "error", "message": "Authentication required"}).to_string(),
            )).await;
            return;
        }
    };

    let users = state.db.collection::<User>("users");

    let user = match users
        .find_one(doc! { "_id": &user_id }, None)
        .await
    {
        Ok(Some(user)) => user,
        Ok(None) => {
            let _ = sender.send(Message::Text(
                json!({"type": "error", "message": "User not found"}).to_string(),
            )).await;
            return;
        }
        Err(e) => {
            tracing::error!("Database error fetching user: {}", e);
            let _ = sender.send(Message::Text(
                json!({"type": "error", "message": "Internal server error"}).to_string(),
            )).await;
            return;
        }
    };

    let tx = state.broadcast_tx.clone();
    let mut rx = tx.subscribe();

    // Broadcast user joined
    let _ = tx.send(json!({
        "type": "user_joined",
        "data": {
            "user_id": user_id.clone(),
            "username": user.username.clone()
        }
    }).to_string());

    let user_id_clone = user_id.clone();
    let username = user.username.clone();

    // Write task: broadcast -> client
    let mut write_task = tokio::spawn(async move {
        while let Ok(msg) = rx.recv().await {
            if sender.send(Message::Text(msg)).await.is_err() {
                break;
            }
        }
    });

    let tx_clone = tx.clone();
    let db_clone = state.db.clone();
    let user_id_clone2 = user_id.clone();
    let username_for_read = username.clone();

    // Read task: client -> broadcast
    let mut read_task = tokio::spawn(async move {
        while let Some(Ok(msg)) = receiver.next().await {
            if let Message::Text(text) = msg {
                if let Ok(ws_msg) = serde_json::from_str::<serde_json::Value>(&text) {
                    let msg_type = ws_msg.get("type").and_then(|v| v.as_str()).unwrap_or("");

                    match msg_type {
                        "message" => {
                            let channel_id = ws_msg.get("channel_id").and_then(|v| v.as_str()).unwrap_or("");
                            let content = ws_msg.get("content").and_then(|v| v.as_str()).unwrap_or("");

                            if channel_id.is_empty() || content.is_empty() {
                                continue;
                            }

                            let msg_id = Uuid::new_v4().to_string();
                            let now = DateTime::from_millis(chrono::Utc::now().timestamp_millis() as i64);

                            let _ = db_clone
                                .collection::<mongodb::bson::Document>("messages")
                                .insert_one(
                                    doc! {
                                        "_id": &msg_id,
                                        "channel_id": channel_id,
                                        "user_id": &user_id_clone2,
                                        "content": content,
                                        "created_at": &now,
                                    },
                                    None,
                                )
                                .await;

                            let response = json!({
                                "type": "message",
                                "data": {
                                    "id": msg_id,
                                    "channel_id": channel_id,
                                    "user_id": user_id_clone2,
                                    "username": username_for_read,
                                    "content": content,
                                    "created_at": now,
                                }
                            });

                            let _ = tx_clone.send(response.to_string());
                        }
                        "typing" => {
                            let channel_id = ws_msg.get("channel_id").and_then(|v| v.as_str()).unwrap_or("");
                            let response = json!({
                                "type": "typing",
                                "data": {
                                    "channel_id": channel_id,
                                    "user_id": user_id_clone2,
                                    "username": username_for_read
                                }
                            });
                            let _ = tx_clone.send(response.to_string());
                        }
                        _ => {}
                    }
                }
            }
        }
    });

    tokio::select! {
        _ = &mut write_task => read_task.abort(),
        _ = &mut read_task => write_task.abort(),
    }

    // Broadcast user left
    let _ = tx.send(json!({
        "type": "user_left",
        "data": {
            "user_id": user_id_clone,
            "username": username
        }
    }).to_string());
}

/// Build gateway sub-router
#[allow(dead_code)]
pub fn router(state: AppState) -> axum::routing::Router {
    axum::routing::Router::new()
        .route("/connect", axum::routing::get(ws_handler))
        .with_state(state)
}