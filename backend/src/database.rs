use mongodb::{options::ClientOptions, Client, Database, IndexModel};
use mongodb::bson::{doc, DateTime};
use std::env;

pub async fn init_db() -> Database {
    let database_url = env::var("DATABASE_URL")
        .unwrap_or_else(|_| "mongodb://localhost:27017".to_string());

    let database_name =
        env::var("DB_NAME").unwrap_or_else(|_| "baathkaro".to_string());

    let mut client_options = ClientOptions::parse(&database_url)
        .await
        .expect("Failed to parse MongoDB connection string");

    client_options.app_name = Some("BaathKaro Backend".to_string());

    let client = Client::with_options(client_options)
        .expect("Failed to initialize MongoDB client");

    let db = client.database(&database_name);

    // Users collection - unique index on username and email
    db.collection::<mongodb::bson::Document>("users")
        .create_index(
            IndexModel::builder()
                .keys(doc! { "username": 1 })
                .options(mongodb::options::IndexOptions::builder().unique(true).build())
                .build(),
            None,
        )
        .await
        .expect("Failed to create username index");

    db.collection::<mongodb::bson::Document>("users")
        .create_index(
            IndexModel::builder()
                .keys(doc! { "email": 1 })
                .options(mongodb::options::IndexOptions::builder().unique(true).build())
                .build(),
            None,
        )
        .await
        .expect("Failed to create email index");

    // Channels collection - unique index on name
    db.collection::<mongodb::bson::Document>("channels")
        .create_index(
            IndexModel::builder()
                .keys(doc! { "name": 1 })
                .options(mongodb::options::IndexOptions::builder().unique(true).build())
                .build(),
            None,
        )
        .await
        .expect("Failed to create channel name index");

    // Messages collection - index on channel_id
    db.collection::<mongodb::bson::Document>("messages")
        .create_index(
            IndexModel::builder()
                .keys(doc! { "channel_id": 1 })
                .build(),
            None,
        )
        .await
        .expect("Failed to create messages channel_id index");

    // Seed default channel if none exist
    let channel_count = db
        .collection::<mongodb::bson::Document>("channels")
        .count_documents(None, None)
        .await
        .unwrap();

    if channel_count == 0 {
        let now = DateTime::from_millis(chrono::Utc::now().timestamp_millis() as i64);
        let password_hash = bcrypt::hash("system", 12).unwrap();

        db.collection::<mongodb::bson::Document>("users")
            .insert_one(
                doc! {
                    "_id": uuid::Uuid::new_v4().to_string(),
                    "username": "System",
                    "email": "system@chatapp.local",
                    "password_hash": &password_hash,
                    "avatar_url": mongodb::bson::Bson::Null,
                    "status": "offline",
                    "created_at": &now,
                    "updated_at": &now,
                },
                None,
            )
            .await
            .expect("Failed to seed system user");

        db.collection::<mongodb::bson::Document>("channels")
            .insert_one(
                doc! {
                    "_id": uuid::Uuid::new_v4().to_string(),
                    "name": "general",
                    "description": "General chat room",
                    "created_by": "system",
                    "created_at": &now,
                },
                None,
            )
            .await
            .expect("Failed to seed default channel");
    }

    db
}