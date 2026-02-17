package main

import (
	"fmt"
	"log"

	"github.com/seatsync/seatsync/internal/config"
	"github.com/seatsync/seatsync/internal/database"
	"github.com/seatsync/seatsync/internal/router"
)

func main() {
	// Load configuration
	cfg := config.Load()

	// Connect to database
	database.Connect(cfg)

	// Seed initial admin user
	database.SeedAdmin()

	// Setup router
	r := router.Setup(database.DB, cfg)

	// Start server
	addr := fmt.Sprintf(":%s", cfg.Port)
	log.Printf("🚀 SeatSync server starting on http://localhost%s", addr)
	log.Printf("📖 API Base: http://localhost%s/api", addr)
	log.Printf("❤️  Health: http://localhost%s/health", addr)

	if err := r.Run(addr); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
