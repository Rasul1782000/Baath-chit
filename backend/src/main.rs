mod api;
mod app;
mod auth;
mod common;
mod database;
mod models;

use axum::{routing::get, Json, Router};
use mongodb::Database;
use serde_json::json;
use tower_http::cors::{Any, CorsLayer};
use tower_http::trace::TraceLayer;

#[derive(Clone)]
pub struct AppState {
    pub db: Database,
    pub broadcast_tx: tokio::sync::broadcast::Sender<String>,
}

#[tokio::main]
async fn main() {
    dotenvy::dotenv().ok();
    tracing_subscriber::fmt::init();

    let db = database::init_db().await;
    let (broadcast_tx, _) = tokio::sync::broadcast::channel::<String>(100);

    let state = AppState { db, broadcast_tx };

    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods(Any)
        .allow_headers(Any);

    // Public and protected routes (all under /api)
    let api_routes = Router::new()
        .nest("/auth", app::auth_routes(state.clone()))
        .nest("/users", app::users_routes(state.clone()))
        .nest("/chats", app::chats_routes(state.clone()))
        .nest("/messages", app::messages_routes(state.clone()));

    // WebSocket gateway
    let ws_routes = Router::new()
        .route("/ws", get(api::gateway::ws_handler))
        .with_state(state.clone());

    let app = Router::new()
        .nest("/api", api_routes)
        .merge(ws_routes)
        .route("/", get(root))
        .route("/health", get(health))
        .layer(cors)
        .layer(TraceLayer::new_for_http());

    if std::env::args().any(|arg| arg == "--routes") {
        api::routes::print_routes();
        use std::io::Write;
        let _ = std::io::stdout().flush();
    }

    let listener = tokio::net::TcpListener::bind("127.0.0.1:3001")
        .await
        .unwrap();

    tracing::info!("BaathKaro server running on http://localhost:3001");
    axum::serve(listener, app).await.unwrap();
}

async fn root() -> Json<serde_json::Value> {
    Json(json!({
        "status": "ok",
        "service": "BaathKaro API",
        "version": "1.0.0",
        "frontend": "http://localhost:3000",
        "docs": "BaathKaro - Chat, Voice & Connect in real-time"
    }))
}

async fn health() -> Json<serde_json::Value> {
    Json(json!({
        "status": "ok",
        "timestamp": chrono::Utc::now().to_rfc3339()
    }))
}