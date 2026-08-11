use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
pub struct RouteInfo {
    pub method: &'static str,
    pub path: &'static str,
    pub description: &'static str,
    pub auth_required: bool,
}

pub fn register_routes() -> Vec<RouteInfo> {
    vec![
        // Root & Health
        RouteInfo {
            method: "GET",
            path: "/",
            description: "API info & service status",
            auth_required: false,
        },
        RouteInfo {
            method: "GET",
            path: "/health",
            description: "Health check",
            auth_required: false,
        },
        // Auth Routes
        RouteInfo {
            method: "POST",
            path: "/auth/register",
            description: "Register a new user account",
            auth_required: false,
        },
        RouteInfo {
            method: "POST",
            path: "/auth/login",
            description: "Login and receive JWT token",
            auth_required: false,
        },
        RouteInfo {
            method: "POST",
            path: "/auth/forgot-password",
            description: "Request password reset token",
            auth_required: false,
        },
        RouteInfo {
            method: "POST",
            path: "/auth/reset-password",
            description: "Reset password with token",
            auth_required: false,
        },
        // User Routes
        RouteInfo {
            method: "GET",
            path: "/api/users/me",
            description: "Get current user profile",
            auth_required: true,
        },
        RouteInfo {
            method: "GET",
            path: "/api/users/search?q={query}",
            description: "Search users by name or email",
            auth_required: true,
        },
        // Chat Routes
        RouteInfo {
            method: "GET",
            path: "/api/chats",
            description: "List all chat channels",
            auth_required: true,
        },
        RouteInfo {
            method: "POST",
            path: "/api/chats",
            description: "Create a new chat channel",
            auth_required: true,
        },
        // Message Routes
        RouteInfo {
            method: "GET",
            path: "/api/messages/{channel_id}",
            description: "Get messages for a channel",
            auth_required: true,
        },
        RouteInfo {
            method: "POST",
            path: "/api/messages/{channel_id}",
            description: "Send a message to a channel",
            auth_required: true,
        },
        // WebSocket Routes
        RouteInfo {
            method: "GET",
            path: "/ws",
            description: "WebSocket connection (standalone)",
            auth_required: false,
        },
        RouteInfo {
            method: "GET",
            path: "/api/gateway/connect",
            description: "WebSocket gateway (REST path, JWT required)",
            auth_required: true,
        },
    ]
}

pub fn print_routes() {
    let routes = register_routes();

    println!("\n╔══════════════════════════════════════════════════════════════╗");
    println!("║              🚀 BaathKaro API Routes                       ║");
    println!("╠══════════════════════════════════════════════════════════════╣");

    let mut current_section = "";

    for route in &routes {
        let section = if route.path.starts_with("/auth") {
            "Auth"
        } else if route.path.starts_with("/api/users") {
            "Users"
        } else if route.path.starts_with("/api/chats") {
            "Chats"
        } else if route.path.starts_with("/api/messages") {
            "Messages"
        } else if route.path.starts_with("/ws") || route.path.starts_with("/api/gateway") {
            "WebSocket"
        } else {
            "System"
        };

        if section != current_section {
            if !current_section.is_empty() {
                println!("║                                                              ║");
            }
            current_section = section;
            println!("║  📁 {}                                                      ", section);
        }

        let auth = if route.auth_required { "🔒" } else { "🌐" };
        println!(
            "║    {} {:<6} {:<40} {}",
            auth, route.method, route.path, route.description
        );
    }

    println!("║                                                              ║");
    println!("╠══════════════════════════════════════════════════════════════╣");
    println!("║  Legend: 🌐 = Public  🔒 = JWT Required                     ║");
    println!("╚══════════════════════════════════════════════════════════════╝\n");
}
