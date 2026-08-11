use axum::{
    extract::State,
    http::StatusCode,
    Json,
};
use bcrypt::{hash, verify};
use chrono::Utc;
use mongodb::bson::{doc, DateTime};
use serde_json::json;
use uuid::Uuid;

use crate::auth::create_token;
use crate::models::{
    AuthResponse, ForgotPasswordRequest, LoginRequest, RegisterRequest, ResetPasswordRequest, User,
};
use crate::AppState;

type AuthResult<T> = Result<Json<T>, (StatusCode, Json<serde_json::Value>)>;

fn err(status: StatusCode, message: &str) -> (StatusCode, Json<serde_json::Value>) {
    (status, Json(json!({ "error": message })))
}

/// POST /auth/register — Create new user account
pub async fn register(
    State(state): State<AppState>,
    Json(mut req): Json<RegisterRequest>,
) -> AuthResult<AuthResponse> {
    req.username = req.username.trim().to_string();
    req.email = req.email.trim().to_lowercase();

    if req.username.len() < 3 {
        return Err(err(StatusCode::BAD_REQUEST, "Username must be at least 3 characters"));
    }
    if req.email.len() < 5 || !req.email.contains('@') {
        return Err(err(StatusCode::BAD_REQUEST, "Invalid email address"));
    }
    if req.password.len() < 8 {
        return Err(err(StatusCode::BAD_REQUEST, "Password must be at least 8 characters"));
    }

    let users = state.db.collection::<User>("users");

    let existing = users
        .find_one(
            doc! { "$or": [{ "email": &req.email }, { "username": &req.username }] },
            None,
        )
        .await
        .map_err(|e| err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()))?;

    if existing.is_some() {
        return Err(err(StatusCode::CONFLICT, "Email or username already exists"));
    }

    let password_hash = hash(&req.password, 12)
        .map_err(|e| err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()))?;

    let user_id = Uuid::new_v4().to_string();

    let user = User::builder(user_id.clone(), req.username.clone(), req.email.clone(), password_hash.clone())
        .build();

    users
        .insert_one(&user, None)
        .await
        .map_err(|e| err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()))?;

    let token = create_token(&user.id)
        .map_err(|e| err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()))?;

    Ok(Json(AuthResponse { token, user: user.into_response() }))
}

/// POST /auth/login — Authenticate user and return JWT
pub async fn login(
    State(state): State<AppState>,
    Json(mut req): Json<LoginRequest>,
) -> AuthResult<AuthResponse> {
    req.email = req.email.trim().to_lowercase();

    let users = state.db.collection::<User>("users");

    let user = users
        .find_one(doc! { "email": &req.email }, None)
        .await
        .map_err(|e| err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()))?
        .ok_or(err(StatusCode::UNAUTHORIZED, "Invalid email or password"))?;

    let valid = verify(&req.password, &user.password_hash)
        .map_err(|e| err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()))?;

    if !valid {
        return Err(err(StatusCode::UNAUTHORIZED, "Invalid email or password"));
    }

    users
        .update_one(
            doc! { "_id": &user.id },
            doc! { "$set": { "status": "online", "updated_at": DateTime::from_millis(Utc::now().timestamp_millis() as i64) } },
            None,
        )
        .await
        .map_err(|e| err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()))?;

    let token = create_token(&user.id)
        .map_err(|e| err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()))?;

    Ok(Json(AuthResponse { token, user: user.into_response() }))
}

/// POST /auth/forgot-password — Request password reset token
pub async fn forgot_password(
    State(state): State<AppState>,
    Json(mut req): Json<ForgotPasswordRequest>,
) -> AuthResult<serde_json::Value> {
    req.email = req.email.trim().to_lowercase();

    let users = state.db.collection::<User>("users");

    let user = users
        .find_one(doc! { "email": &req.email }, None)
        .await
        .map_err(|e| err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()))?;

    let reset_token = Uuid::new_v4().to_string();
    let expires = Utc::now() + chrono::Duration::hours(1);

    if let Some(user) = user {
        let resets = state.db.collection::<mongodb::bson::Document>("password_resets");

        let _ = resets
            .insert_one(
                doc! {
                    "_id": Uuid::new_v4().to_string(),
                    "user_id": &user.id,
                    "token": &reset_token,
                    "expires_at": DateTime::from_millis(expires.timestamp_millis() as i64),
                    "used": 0,
                    "created_at": DateTime::from_millis(Utc::now().timestamp_millis() as i64),
                },
                None,
            )
            .await;

        tracing::info!("Password reset token for {}: {}", req.email, reset_token);
    }

    let mut response = json!({
        "message": "If an account with that email exists, a password reset link has been sent."
    });

    #[cfg(debug_assertions)]
    {
        response["reset_token"] = serde_json::Value::String(reset_token);
    }

    Ok(Json(response))
}

/// POST /auth/reset-password — Reset password using token
pub async fn reset_password(
    State(state): State<AppState>,
    Json(req): Json<ResetPasswordRequest>,
) -> AuthResult<serde_json::Value> {
    if req.new_password.len() < 8 {
        return Err(err(StatusCode::BAD_REQUEST, "Password must be at least 8 characters"));
    }

    let resets = state.db.collection::<mongodb::bson::Document>("password_resets");

    let reset_doc = resets
        .find_one(
            doc! {
                "$and": [
                    { "token": &req.token },
                    { "used": { "$ne": 1 } },
                ]
            },
            None,
        )
        .await
        .map_err(|e| err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()))?;

    let reset_record = reset_doc.ok_or(err(StatusCode::BAD_REQUEST, "Invalid or expired reset token"))?;

    let expires_at = reset_record
        .get("expires_at")
        .and_then(|v| v.as_datetime())
        .ok_or(err(StatusCode::BAD_REQUEST, "Invalid token expiry"))?;

    // Convert bson::DateTime to chrono::DateTime<Utc>
    let expires = chrono::DateTime::<Utc>::from_timestamp(expires_at.timestamp_millis(), 0).unwrap();

    if Utc::now() > expires {
        return Err(err(StatusCode::BAD_REQUEST, "Reset token has expired"));
    }

    let user_id = reset_record
        .get_str("user_id")
        .map_err(|_| err(StatusCode::INTERNAL_SERVER_ERROR, "Invalid reset record"))?;

    let password_hash = hash(&req.new_password, 12)
        .map_err(|e| err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()))?;

    let users = state.db.collection::<User>("users");

    users
        .update_one(
            doc! { "_id": user_id },
            doc! { "$set": { "password_hash": &password_hash, "updated_at": DateTime::from_millis(Utc::now().timestamp_millis() as i64) } },
            None,
        )
        .await
        .map_err(|e| err(StatusCode::INTERNAL_SERVER_ERROR, &e.to_string()))?;

    let reset_id = reset_record
        .get_str("_id")
        .map_err(|_| err(StatusCode::INTERNAL_SERVER_ERROR, "Invalid reset record"))?;

    resets
        .update_one(
            doc! { "_id": reset_id },
            doc! { "$set": { "used": 1 } },
            None,
        )
        .await
        .ok();

    Ok(Json(json!({ "message": "Password has been reset successfully" })))
}

/// Build auth sub-router
pub fn router(state: AppState) -> axum::routing::Router {
    axum::routing::Router::new()
        .route("/register", axum::routing::post(register))
        .route("/login", axum::routing::post(login))
        .route("/forgot-password", axum::routing::post(forgot_password))
        .route("/reset-password", axum::routing::post(reset_password))
        .with_state(state)
}