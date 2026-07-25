import pygame
import sys
import random
import math

# Initialize Pygame
pygame.init()

# Constants
SCREEN_WIDTH = 800
SCREEN_HEIGHT = 600
FPS = 60

# Colors
BLACK = (0, 0, 0)
WHITE = (255, 255, 255)
BLUE = (100, 150, 255)
LIGHT_BLUE = (150, 200, 255)
RED = (255, 100, 100)
YELLOW = (255, 255, 100)
ORANGE = (255, 200, 100)

# Game setup
screen = pygame.display.set_mode((SCREEN_WIDTH, SCREEN_HEIGHT))
pygame.display.set_caption("Stellar Vault Runner - Pygame Prototype")
clock = pygame.time.Clock()
font = pygame.font.Font(None, 36)
small_font = pygame.font.Font(None, 24)

class Rocket:
    def __init__(self):
        self.reset()

    def reset(self):
        self.x = 100
        self.y = SCREEN_HEIGHT // 2
        self.vy = 0
        self.width = 25
        self.height = 45
        self.thrusting = False

    def update(self, thrusting):
        self.thrusting = thrusting
        # Constant forward speed
        self.x += 5
        # Gravity
        self.vy += 0.4
        # Thrust
        if thrusting:
            self.vy -= 0.9
        # Update position
        self.y += self.vy
        # Boundaries (soft)
        if self.y < 20:
            self.y = 20
            self.vy = 0
        if self.y > SCREEN_HEIGHT - 70:
            self.y = SCREEN_HEIGHT - 70
            self.vy = 0

    def get_rect(self):
        return pygame.Rect(self.x - 100, self.y, self.width, self.height)  # Offset for camera

    def draw(self, camera_x):
        # Rocket body
        rocket_rect = pygame.Rect(100, self.y, self.width, self.height)
        pygame.draw.rect(screen, BLUE, rocket_rect)
        pygame.draw.rect(screen, LIGHT_BLUE, rocket_rect, 2)
        
        # Cockpit
        pygame.draw.circle(screen, WHITE, (int(100 + self.width // 2), int(self.y + 10)), 8)
        
        # Wings
        pygame.draw.polygon(screen, LIGHT_BLUE, [(100, self.y + 15), (80, self.y + 25), (100, self.y + 35)])
        pygame.draw.polygon(screen, LIGHT_BLUE, [(100 + self.width, self.y + 15), (120, self.y + 25), (100 + self.width, self.y + 35)])
        
        # Thrust flame (animated)
        if self.thrusting:
            flame_length = 25 + math.sin(pygame.time.get_ticks() * 0.02) * 5
            points = [
                (100 + self.width // 2, self.y + self.height),
                (100 + self.width // 2 - 12, self.y + self.height + flame_length),
                (100 + self.width // 2 + 12, self.y + self.height + flame_length)
            ]
            pygame.draw.polygon(screen, ORANGE, points)
            pygame.draw.polygon(screen, YELLOW, [(100 + self.width // 2, self.y + self.height),
                                                 (100 + self.width // 2 - 8, self.y + self.height + flame_length // 2),
                                                 (100 + self.width // 2 + 8, self.y + self.height + flame_length // 2)])

class Obstacle:
    def __init__(self, x):
        gap_height = 160
        min_gap_y = 80
        max_gap_y = SCREEN_HEIGHT - 80 - gap_height
        self.gap_y = random.randint(min_gap_y, max_gap_y)
        self.gap_height = gap_height
        self.width = 60
        self.x = x
        self.passed = False

    def update(self, speed):
        self.x -= speed

    def get_top_rect(self, camera_x):
        return pygame.Rect(self.x - camera_x, 0, self.width, self.gap_y)

    def get_bot_rect(self, camera_x):
        return pygame.Rect(self.x - camera_x, self.gap_y + self.gap_height, self.width, SCREEN_HEIGHT)

    def draw(self, camera_x):
        # Top pillar
        top_rect = self.get_top_rect(camera_x)
        pygame.draw.rect(screen, RED, top_rect)
        pygame.draw.rect(screen, YELLOW, top_rect, 3)
        
        # Bot pillar
        bot_rect = self.get_bot_rect(camera_x)
        pygame.draw.rect(screen, RED, bot_rect)
        pygame.draw.rect(screen, YELLOW, bot_rect, 3)
        
        # Glow effect
        pygame.draw.rect(screen, (255, 150, 50, 50), top_rect.inflate(6, 6), border_radius=5)
        pygame.draw.rect(screen, (255, 150, 50, 50), bot_rect.inflate(6, 6), border_radius=5)

def draw_background(camera_x):
    # Starfield (simple parallax)
    for i in range(50):
        star_x = (camera_x * 0.3 + i * 17) % (SCREEN_WIDTH * 2)
        star_y = (i * 13) % SCREEN_HEIGHT
        size = random.randint(1, 3)
        pygame.draw.circle(screen, WHITE, (int(star_x), int(star_y)), size)
    
    # Warehouse panels (scroll slower)
    panel_width = 100
    for i in range(10):
        panel_x = (camera_x * 0.1 + i * panel_width) % (SCREEN_WIDTH + panel_width)
        pygame.draw.rect(screen, (50, 50, 80), (panel_x, 0, panel_width, SCREEN_HEIGHT))
        pygame.draw.rect(screen, (100, 100, 150), (panel_x, 0, panel_width, SCREEN_HEIGHT), 2)

def main():
    rocket = Rocket()
    obstacles = []
    camera_x = 0
    score = 0
    high_score = 0
    game_state = "playing"  # playing, game_over
    spawn_timer = 0
    speed = 5

    running = True
    while running:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False
            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_ESCAPE:
                    running = False
                if game_state == "game_over" and event.key == pygame.K_SPACE:
                    # Restart
                    rocket.reset()
                    obstacles.clear()
                    camera_x = 0
                    score = 0
                    game_state = "playing"
                    spawn_timer = 0

        keys = pygame.key.get_pressed()
        thrusting = keys[pygame.K_SPACE] or keys[pygame.K_UP]

        if game_state == "playing":
            # Update rocket
            rocket.update(thrusting)
            camera_x = rocket.x - 100

            # Spawn obstacles
            spawn_timer += 1
            if spawn_timer > 90:  # Every ~1.5 sec
                obstacles.append(Obstacle(camera_x + SCREEN_WIDTH + 50))
                spawn_timer = 0

            # Update obstacles
            for obs in obstacles[:]:
                obs.update(speed)
                if obs.x + obs.width < 0:
                    obstacles.remove(obs)
                    score += 1
                elif not obs.passed and obs.x + obs.width < rocket.x:
                    obs.passed = True

            # Collision detection
            rocket_rect = rocket.get_rect()
            collided = False
            for obs in obstacles:
                if rocket_rect.colliderect(obs.get_top_rect(camera_x)) or rocket_rect.colliderect(obs.get_bot_rect(camera_x)):
                    collided = True
                    break
            if collided or rocket.y >= SCREEN_HEIGHT - 50:
                game_state = "game_over"
                high_score = max(high_score, score)

        # Draw
        screen.fill(BLACK)
        draw_background(camera_x)

        if game_state == "playing":
            # Draw obstacles
            for obs in obstacles:
                obs.draw(camera_x)
            
            # Draw rocket
            rocket.draw(camera_x)

            # HUD
            score_text = font.render(f"Distance: {score}", True, WHITE)
            screen.blit(score_text, (10, 10))
        else:
            # Game Over screen
            overlay = pygame.Surface((SCREEN_WIDTH, SCREEN_HEIGHT))
            overlay.set_alpha(128)
            overlay.fill(BLACK)
            screen.blit(overlay, (0, 0))

            title = font.render("GAME OVER", True, RED)
            score_text = font.render(f"Final Distance: {score}", True, WHITE)
            high_text = small_font.render(f"High Score: {high_score}", True, YELLOW)
            restart_text = small_font.render("Press SPACE to Restart | ESC to Quit", True, WHITE)

            screen.blit(title, (SCREEN_WIDTH//2 - title.get_width()//2, 200))
            screen.blit(score_text, (SCREEN_WIDTH//2 - score_text.get_width()//2, 280))
            screen.blit(high_text, (SCREEN_WIDTH//2 - high_text.get_width()//2, 320))
            screen.blit(restart_text, (SCREEN_WIDTH//2 - restart_text.get_width()//2, 400))

        pygame.display.flip()
        clock.tick(FPS)

    pygame.quit()
    sys.exit()

if __name__ == "__main__":
    main()