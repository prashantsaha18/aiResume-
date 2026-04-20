#!/usr/bin/env bash
# ResumeAI Pro — Frontend Quick Setup Script
set -e
GREEN='\033[0;32m'; YELLOW='\033[1;33m'; BLUE='\033[0;34m'; NC='\033[0m'

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}    ResumeAI Pro — Frontend Setup        ${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"

if ! command -v node &>/dev/null; then
  echo "Node.js not found. Install Node.js 18+"; exit 1
fi
echo -e "${GREEN}✓ Node $(node --version)${NC}"

if [ ! -f ".env" ]; then
  cp .env.example .env
  echo -e "\n${YELLOW}⚠ Created .env from .env.example${NC}"
  echo -e "${YELLOW}  → Add your Firebase config and API URL${NC}"
  read -p "Press Enter after configuring .env..."
fi

echo -e "\n${YELLOW}Installing npm packages...${NC}"
npm install
echo -e "${GREEN}✓ Packages installed${NC}"

echo -e "\n${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✓ Frontend ready!${NC}"
echo -e "${GREEN}  Start dev server: npm start${NC}"
echo -e "${GREEN}  Production build: npm run build${NC}"
echo -e "${GREEN}  App: http://localhost:3000${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
