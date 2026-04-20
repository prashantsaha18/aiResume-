#!/usr/bin/env bash
# ResumeAI Pro — Backend Quick Setup Script
# Run: chmod +x setup.sh && ./setup.sh

set -e
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; BLUE='\033[0;34m'; NC='\033[0m'

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}    ResumeAI Pro — Backend Setup         ${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"

# Check Python
if ! command -v python3 &>/dev/null; then
  echo -e "${RED}✗ Python 3 not found. Install Python 3.11+${NC}"; exit 1
fi
echo -e "${GREEN}✓ Python $(python3 --version)${NC}"

# Check PostgreSQL
if ! command -v psql &>/dev/null; then
  echo -e "${YELLOW}⚠ PostgreSQL not found. Install PostgreSQL 15+${NC}"
fi

# Virtualenv
if [ ! -d "venv" ]; then
  echo -e "\n${YELLOW}Creating virtual environment...${NC}"
  python3 -m venv venv
fi
source venv/bin/activate
echo -e "${GREEN}✓ Virtual environment activated${NC}"

# Install deps
echo -e "\n${YELLOW}Installing Python dependencies...${NC}"
pip install -r requirements.txt -q
echo -e "${GREEN}✓ Dependencies installed${NC}"

# .env setup
if [ ! -f ".env" ]; then
  cp .env.example .env
  echo -e "\n${YELLOW}⚠ Created .env from .env.example${NC}"
  echo -e "${YELLOW}  → Edit .env with your credentials before continuing${NC}"
  echo -e "${YELLOW}  → Required: DB_PASSWORD, FIREBASE_CREDENTIALS_PATH, GEMINI_API_KEY${NC}"
  read -p "Press Enter after configuring .env..."
fi

# Create DB
echo -e "\n${YELLOW}Setting up database...${NC}"
source .env
psql -U "${DB_USER:-postgres}" -c "CREATE DATABASE ${DB_NAME:-resumeai_db};" 2>/dev/null || echo -e "${YELLOW}  (Database may already exist — continuing)${NC}"

# Migrations
echo -e "\n${YELLOW}Running migrations...${NC}"
python manage.py migrate
echo -e "${GREEN}✓ Migrations complete${NC}"

# Collect static
python manage.py collectstatic --noinput -v 0
echo -e "${GREEN}✓ Static files collected${NC}"

echo -e "\n${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✓ Backend ready!${NC}"
echo -e "${GREEN}  Start: python manage.py runserver${NC}"
echo -e "${GREEN}  Admin: http://localhost:8000/admin${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
