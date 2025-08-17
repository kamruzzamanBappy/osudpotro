# The Deploy Begins :)

```bash
npm i -g cross-env
yarn install
# Copy the example config file and customize
cp config/index.js.example config/index.js
vim config/index.js 
```
```
yarn dev
```

## Build Process

```bash
# Compile the frontend, start the backend
yarn build
yarn start
# Please use forever to run this in prod
# ideally w/ a NGINX reverse proxy as well
```


# deploy in server (ubuntu 18/16)

## install nginx and yarn and pm
```bash
sudo apt install nginx

curl -sS https://dl.yarnpkg.com/debian/pubkey.gpg | sudo apt-key add -
echo "deb https://dl.yarnpkg.com/debian/ stable main" | sudo tee /etc/apt/sources.list.d/yarn.list
sudo apt-get update && sudo apt-get install yarn

yarn global add pm2
```

## Ready app

```bash
yarn install
yarn build
```

## Set nginx config file

Edit /etc/nginx/sites-available/default file

```nginx
server {
    server_name osudpotro.com www.osudpotro.com;

    location / {
    # reverse proxy for next server
    proxy_pass http://localhost:3100;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
    }
}
```
Test config 


## Install Certbot

```bash
sudo add-apt-repository ppa:certbot/certbot
sudo apt install python-certbot-nginx
```

## Add SSL

```bash
sudo certbot --nginx -d osudpotro.com -d www.osudpotro.com
```