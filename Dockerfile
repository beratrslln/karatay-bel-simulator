# Oyunun sunucusu: derleme ve paket yok, yalnız çalışması için gereken dosyalar girer
FROM node:22-alpine
WORKDIR /oyun
ENV NODE_ENV=production PORT=8080
COPY package.json sunucu.mjs oda.mjs stun.mjs kariyer.mjs kariyer-depo.mjs is-gorev.mjs is-yer.json kariyer-yer.bin ./
COPY araclar/dosya-listesi.mjs araclar/
COPY public public
# online kariyerin profilleri: burası geçicidir, kalıcı kopya KARIYER_DEPO adresindedir (kariyer-depo.mjs)
ENV KARIYER=/oyun/kayit/kariyer.db
RUN mkdir kayit && chown node kayit
# kök kullanıcıyla çalışmaz
USER node
EXPOSE 8080
CMD ["node", "sunucu.mjs"]
