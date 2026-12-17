#!/usr/bin/env bash
# Publica o site (git push NÃO publica mais): constrói aqui, envia a imagem ao speedtech-7 e troca o container.
# Se a versão nova não responder, volta sozinho para a anterior.
set -euo pipefail
cd "$(dirname "$0")/../.."
V=$(git rev-parse --short HEAD); [ -z "$(git status --porcelain -- app public package.json next.config.ts)" ] || V="$V-local"
docker build -q -f infra/site/Dockerfile -t "natal-site:$V" .
docker save "natal-site:$V" | gzip -1 | ssh speedtech-7 'gunzip | docker load -q'
scp -q infra/site/docker-compose.yml speedtech-7:/opt/natal/
ssh speedtech-7 "V=$V bash -s" <<'R'
set -e; cd /opt/natal
docker tag natal-site:atual natal-site:anterior 2>/dev/null || true
docker tag natal-site:$V natal-site:atual; docker compose up -d 2>&1 | tail -1
for i in $(seq 1 20); do sleep 2
  IP=$(docker inspect natal_site --format '{{.NetworkSettings.Networks.natal.IPAddress}}')
  [ "$(curl -s -o /dev/null -m 5 -w '%{http_code}' http://$IP:3000/api/auth)" = 200 ] && { echo "no ar: $V"; docker images natal-site --format '{{.Tag}}' | grep -vxE "atual|anterior|$V" | sed 's/^/natal-site:/' | xargs -r docker rmi >/dev/null 2>&1 || true; exit 0; }
done
echo "FALHOU, voltando para a anterior"; docker logs --tail 20 natal_site; docker tag natal-site:anterior natal-site:atual; docker compose up -d; exit 1
R
docker rmi "natal-site:$V" >/dev/null
curl -s -o /dev/null -w "https://natalemfamilia.com.br %{http_code}\n" https://natalemfamilia.com.br/entrar
