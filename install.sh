#!/data/data/com.termux/files/usr/bin/bash

# ================================================
#  🇧🇷 fembrasileira 1.0 - Script de Instalação
#  Auto-installer para Termux
# ================================================

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo ""
echo -e "${GREEN}╔═══════════════════════════════════╗${NC}"
echo -e "${GREEN}║  🇧🇷  fembrasileira 1.0 Installer  ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════╝${NC}"
echo ""

echo -e "${CYAN}[1/7] Atualizando pacotes...${NC}"
pkg update -y && pkg upgrade -y

echo ""
echo -e "${CYAN}[2/7] Instalando Node.js...${NC}"
pkg install nodejs-lts -y

echo ""
echo -e "${CYAN}[3/7] Instalando FFmpeg...${NC}"
pkg install ffmpeg -y

echo ""
echo -e "${CYAN}[4/7] Instalando Python e yt-dlp...${NC}"
pkg install python -y
pip install yt-dlp --quiet

echo ""
echo -e "${CYAN}[5/7] Instalando Git...${NC}"
pkg install git -y

echo ""
echo -e "${CYAN}[6/7] Instalando dependências do bot...${NC}"
npm install

echo ""
echo -e "${CYAN}[7/7] Instalando PM2 (keep-alive)...${NC}"
npm install -g pm2

echo ""
echo -e "${GREEN}╔═══════════════════════════════════╗${NC}"
echo -e "${GREEN}║  ✅  Instalação concluída!  🇧🇷     ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}⚙️  Configure seu número em: src/settings.js${NC}"
echo -e "${YELLOW}   Procure por: owners: [\"5511999999999\"]${NC}"
echo -e "${YELLOW}   e troque pelo seu número!${NC}"
echo ""
echo -e "${CYAN}🚀 Para iniciar o bot:${NC}"
echo -e "   ${GREEN}node index.js${NC}"
echo ""
echo -e "${CYAN}🔄 Para manter rodando em background:${NC}"
echo -e "   ${GREEN}pm2 start index.js --name fembrasileira${NC}"
echo ""
echo -e "${GREEN}🇧🇷 fembrasileira 1.0 - Bora usar! 🇧🇷${NC}"
echo ""
