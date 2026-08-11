use axum::{
    extract::State,
    http::StatusCode,
    Json,
};
use futures::TryStreamExt;
use mongodb::bson::doc;

use crate::models::{User, UserResponse};
use crate::AppState;

/// GET /api/users/search — Search users
pub async fn search_users(
    State(state): State<AppState>,
    axum::extract::Query(query): axum::extract::Query<std::collections::HashMap<String, String>>,
) -> Result<Json<Vec<UserResponse>>, (StatusCode, String)> {
    let q = query.get("q").map(|s| s.as_str()).unwrap_or("");

    let filter = if q.is_empty() {
        doc! {}
    } else {
        doc! {
            "$or": [
                { "username": { "$regex": q, "$options": "i" } },
                { "email": { "$regex": q, "$options": "i" } }
            ]
        }
    };

    let users: Vec<User> = state
        .db
        .collection::<User>("users")
        .find(filter, None)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?
        .try_collect()
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    let response: Vec<UserResponse> = users.into_iter().map(|u| u.into_response()).collect();

    Ok(Json(response))
}

/// GET /api/users/me — Get current user profile
pub async fn get_me(
    axum::extract::Extension(user): axum::extract::Extension<User>,
) -> Json<UserResponse> {
    Json(user.into_response())
}

pub fn router(state: AppState) -> axum::routing::Router {
    use crate::common::middleware::auth_middleware;

    axum::routing::Router::new()
        .route("/search", axum::routing::get(search_users))
        .route("/me", axum::routing::get(get_me))
        .with_state(state.clone())
        .layer(axum::middleware::from_fn_with_state(
            state,
            auth_middleware,
        ))
}