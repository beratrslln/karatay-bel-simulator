# Oyunun sunucusu: derleme ve paket yok, yalnız çalışması için gereken dosyalar girer
FROM node:22-alpine
WORKDIR /oyun
ENV NODE_ENV=production PORT=8080
COPY package.json sunucu.mjs oda.mjs stun.mjs ./
COPY araclar/dosya-listesi.mjs araclar/
COPY public public
# kök kullanıcıyla çalışmaz
USER node
EXPOSE 8080
CMD ["node", "sunucu.mjs"]
