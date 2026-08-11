use axum::{
    extract::State,
    http::StatusCode,
    Json,
};
use futures::TryStreamExt;
use mongodb::bson::{doc, DateTime};
use chrono::Utc;
use uuid::Uuid;

use crate::models::{Channel, CreateChannelRequest};
use crate::AppState;

/// GET /api/chats — List all channels
pub async fn list_channels(
    State(state): State<AppState>,
) -> Result<Json<Vec<Channel>>, (StatusCode, String)> {
    let channels: Vec<Channel> = state
        .db
        .collection::<Channel>("channels")
        .find(doc! {}, None)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?
        .try_collect()
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    Ok(Json(channels))
}

/// POST /api/chats — Create a new channel
pub async fn create_channel(
    State(state): State<AppState>,
    axum::extract::Extension(user): axum::extract::Extension<crate::models::User>,
    Json(req): Json<CreateChannelRequest>,
) -> Result<Json<Channel>, (StatusCode, String)> {
    if req.name.len() < 2 {
        return Err((
            StatusCode::BAD_REQUEST,
            "Channel name must be at least 2 characters".to_string(),
        ));
    }

    let existing = state
        .db
        .collection::<Channel>("channels")
        .find_one(doc! { "name": &req.name }, None)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    if existing.is_some() {
        return Err((StatusCode::CONFLICT, "Channel name already exists".to_string()));
    }

    let channel_id = Uuid::new_v4().to_string();
    let now = DateTime::from_millis(Utc::now().timestamp_millis() as i64);

    let channel = Channel {
        id: channel_id,
        name: req.name,
        description: req.description,
        created_by: user.id,
        created_at: now,
    };

    state
        .db
        .collection::<Channel>("channels")
        .insert_one(&channel, None)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    Ok(Json(channel))
}

/// Build chats sub-router (protected)
pub fn router(state: AppState) -> axum::routing::Router {
    use crate::common::middleware::auth_middleware;

    axum::routing::Router::new()
        .route(
            "/",
            axum::routing::get(list_channels).post(create_channel),
        )
        .with_state(state.clone())
        .layer(axum::middleware::from_fn_with_state(
            state,
            auth_middleware,
        ))
}