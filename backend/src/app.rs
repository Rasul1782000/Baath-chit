use axum::routing::Router;

use crate::api::{auth, chats, messages, users};
use crate::AppState;

pub fn auth_routes(state: AppState) -> Router {
    auth::router(state)
}

pub fn users_routes(state: AppState) -> Router {
    users::router(state)
}

pub fn chats_routes(state: AppState) -> Router {
    chats::router(state)
}

pub fn messages_routes(state: AppState) -> Router {
    messages::router(state)
}