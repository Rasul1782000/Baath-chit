use axum::{
    body::Body,
    extract::{Request, State},
    http::{Response, StatusCode},
    middleware::Next,
    response::IntoResponse,
    Json,
};
use mongodb::bson::doc;
use serde_json::json;

use crate::auth::verify_token;
use crate::models::User;
use crate::AppState;

fn json_error(status: StatusCode, message: &str) -> Response<Body> {
    (status, Json(json!({ "error": message }))).into_response()
}

/// JWT Authentication Middleware
/// Extracts Bearer token, verifies it, and injects User into request extensions
pub async fn auth_middleware(
    State(state): State<AppState>,
    mut req: Request,
    next: Next,
) -> Response<Body> {
    let auth_header = req
        .headers()
        .get("Authorization")
        .and_then(|value| value.to_str().ok());

    let token = match auth_header {
        Some(header) if header.starts_with("Bearer ") => &header[7..],
        _ => {
            tracing::warn!("Missing or malformed Authorization header");
            return json_error(StatusCode::UNAUTHORIZED, "Missing or invalid Authorization header");
        }
    };

    let claims = match verify_token(token) {
        Ok(claims) => claims,
        Err(e) => {
            tracing::warn!("Token verification failed: {}", e);
            return json_error(StatusCode::UNAUTHORIZED, "Invalid or expired token");
        }
    };

    let users = state.db.collection::<User>("users");

    let user = match users
        .find_one(doc! { "_id": &claims.sub }, None)
        .await
    {
        Ok(Some(user)) => user,
        Ok(None) => {
            tracing::warn!("User not found for sub: {}", claims.sub);
            return json_error(StatusCode::UNAUTHORIZED, "User not found");
        }
        Err(e) => {
            tracing::error!("Database error fetching user: {}", e);
            return json_error(StatusCode::INTERNAL_SERVER_ERROR, "Internal server error");
        }
    };

    req.extensions_mut().insert(user);

    next.run(req).await
}