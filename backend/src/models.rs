use serde::{Deserialize, Serialize};
use mongodb::bson::DateTime;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct User {
    #[serde(rename = "_id")]
    pub id: String,
    pub username: String,
    pub email: String,
    pub password_hash: String,
    pub avatar_url: Option<String>,
    pub status: String,
    pub created_at: DateTime,
    pub updated_at: DateTime,
}

/// User response without sensitive fields
#[derive(Debug, Serialize)]
pub struct UserResponse {
    pub id: String,
    pub username: String,
    pub email: String,
    pub avatar_url: Option<String>,
    pub status: String,
    pub created_at: DateTime,
    pub updated_at: DateTime,
}

impl From<User> for UserResponse {
    fn from(user: User) -> Self {
        UserResponse {
            id: user.id,
            username: user.username,
            email: user.email,
            avatar_url: user.avatar_url,
            status: user.status,
            created_at: user.created_at,
            updated_at: user.updated_at,
        }
    }
}

#[derive(Debug, Deserialize)]
pub struct RegisterRequest {
    pub username: String,
    pub email: String,
    pub password: String,
}

#[derive(Debug, Deserialize)]
pub struct LoginRequest {
    pub email: String,
    pub password: String,
}

#[derive(Debug, Deserialize)]
pub struct ForgotPasswordRequest {
    pub email: String,
}

#[derive(Debug, Deserialize)]
pub struct ResetPasswordRequest {
    pub token: String,
    pub new_password: String,
}

#[derive(Debug, Serialize)]
pub struct AuthResponse {
    pub token: String,
    pub user: UserResponse,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Channel {
    #[serde(rename = "_id")]
    pub id: String,
    pub name: String,
    pub description: Option<String>,
    pub created_by: String,
    pub created_at: DateTime,
}

#[derive(Debug, Deserialize)]
pub struct CreateChannelRequest {
    pub name: String,
    pub description: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[allow(dead_code)]
pub struct Message {
    #[serde(rename = "_id")]
    pub id: String,
    pub channel_id: String,
    pub user_id: String,
    pub content: String,
    pub created_at: DateTime,
}

#[derive(Debug, Deserialize)]
pub struct SendMessageRequest {
    pub channel_id: String,
    pub content: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct MessageWithUser {
    #[serde(rename = "_id")]
    pub id: String,
    pub channel_id: String,
    pub content: String,
    pub username: String,
    pub avatar_url: Option<String>,
    pub created_at: DateTime,
}

#[derive(Debug, Serialize)]
#[allow(dead_code)]
pub struct ChatState {
    pub channels: Vec<Channel>,
    pub online_users: Vec<String>,
}

#[derive(Debug, Deserialize)]
#[allow(dead_code)]
pub struct WebSocketMessage {
    #[serde(rename = "type")]
    pub msg_type: String,
    pub channel_id: Option<String>,
    pub content: Option<String>,
}

#[derive(Debug, Serialize)]
#[allow(dead_code)]
pub struct WebSocketResponse {
    #[serde(rename = "type")]
    pub msg_type: String,
    pub data: serde_json::Value,
}

impl User {
    pub fn builder(id: String, username: String, email: String, password_hash: String) -> UserBuilder {
        UserBuilder {
            id,
            username,
            email,
            password_hash,
            avatar_url: None,
            status: "online".to_string(),
            created_at: DateTime::from_millis(chrono::Utc::now().timestamp_millis() as i64),
            updated_at: DateTime::from_millis(chrono::Utc::now().timestamp_millis() as i64),
        }
    }
}

pub struct UserBuilder {
    id: String,
    username: String,
    email: String,
    password_hash: String,
    avatar_url: Option<String>,
    status: String,
    created_at: DateTime,
    updated_at: DateTime,
}

impl UserBuilder {
    #[allow(dead_code)]
    pub fn avatar_url(mut self, avatar_url: Option<String>) -> Self {
        self.avatar_url = avatar_url;
        self
    }

    #[allow(dead_code)]
    pub fn status(mut self, status: String) -> Self {
        self.status = status;
        self
    }

    pub fn build(self) -> User {
        User {
            id: self.id,
            username: self.username,
            email: self.email,
            password_hash: self.password_hash,
            avatar_url: self.avatar_url,
            status: self.status,
            created_at: self.created_at,
            updated_at: self.updated_at,
        }
    }
}

// Implement conversion to avoid password_hash being exposed in API responses
impl User {
    pub fn into_response(self) -> UserResponse {
        self.into()
    }
}