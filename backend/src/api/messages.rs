use axum::{
    extract::{Path, State},
    http::StatusCode,
    Json,
};
use futures::TryStreamExt;
use mongodb::bson::{doc, Document, DateTime};
use chrono::Utc;
use uuid::Uuid;

use crate::models::{MessageWithUser, SendMessageRequest, User};
use crate::AppState;

/// GET /api/messages/:channel_id — Fetch message history
pub async fn get_messages(
    State(state): State<AppState>,
    Path(channel_id): Path<String>,
) -> Result<Json<Vec<MessageWithUser>>, (StatusCode, String)> {
    let mut messages: Vec<MessageWithUser> = Vec::new();

    let mut cursor = state
        .db
        .collection::<Document>("messages")
        .aggregate(
            vec![
                doc! { "$match": { "channel_id": &channel_id } },
                doc! {
                    "$lookup": {
                        "from": "users",
                        "localField": "user_id",
                        "foreignField": "_id",
                        "as": "user"
                    }
                },
                doc! { "$unwind": "$user" },
                doc! {
                    "$project": {
                        "_id": 1,
                        "channel_id": 1,
                        "content": 1,
                        "username": "$user.username",
                        "avatar_url": "$user.avatar_url",
                        "created_at": 1
                    }
                },
                doc! { "$sort": { "created_at": 1 } },
                doc! { "$limit": 100 },
            ],
            None,
        )
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    while let Some(result) = cursor
        .try_next()
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?
    {
        let doc = bson::from_document(result)
            .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
        messages.push(doc);
    }

    Ok(Json(messages))
}

/// POST /api/messages/:channel_id — Send a message via REST (fallback)
pub async fn send_message(
    State(state): State<AppState>,
    axum::extract::Extension(user): axum::extract::Extension<User>,
    Path(channel_id): Path<String>,
    Json(req): Json<SendMessageRequest>,
) -> Result<Json<MessageWithUser>, (StatusCode, String)> {
    if req.content.trim().is_empty() {
        return Err((
            StatusCode::BAD_REQUEST,
            "Message content cannot be empty".to_string(),
        ));
    }

    if req.channel_id != channel_id {
        return Err((StatusCode::BAD_REQUEST, "Channel ID mismatch".to_string()));
    }

    let channel = state
        .db
        .collection::<crate::models::Channel>("channels")
        .find_one(doc! { "_id": &channel_id }, None)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    if channel.is_none() {
        return Err((StatusCode::NOT_FOUND, "Channel not found".to_string()));
    }

    let msg_id = Uuid::new_v4().to_string();
    let now = DateTime::from_millis(Utc::now().timestamp_millis() as i64);

    state
        .db
        .collection::<Document>("messages")
        .insert_one(
            doc! {
                "_id": &msg_id,
                "channel_id": &channel_id,
                "user_id": &user.id,
                "content": &req.content,
                "created_at": &now,
            },
            None,
        )
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    let message = MessageWithUser {
        id: msg_id,
        channel_id,
        content: req.content,
        username: user.username.clone(),
        avatar_url: user.avatar_url.clone(),
        created_at: now,
    };

    Ok(Json(message))
}

/// Build messages sub-router (protected)
pub fn router(state: AppState) -> axum::routing::Router {
    use crate::common::middleware::auth_middleware;

    axum::routing::Router::new()
        .route(
            "/:channel_id",
            axum::routing::get(get_messages).post(send_message),
        )
        .with_state(state.clone())
        .layer(axum::middleware::from_fn_with_state(
            state,
            auth_middleware,
        ))
}