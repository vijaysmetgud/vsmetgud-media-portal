This Portal is for accessing my files like pdfs, videos, audios etc on local laptop 

HELLO VIJAY METGUD



In Master node:

sudo  cp -r /media/sf_e-drive/AUDIOS--- /mnt/media/AUDIOS---
sudo chown -R 101:101 /media/sf_e-drive
sudo chmod -R 755 /media/sf_e-drive


In WORKER VM:

sudo cp -r /media/sf_e-drive/ /mnt/media/
sudo chown -R 101:101 /mnt/media
sudo chmod -R 755 /mnt/media



   1  wget https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb

   2  sudo dpkg -i cloudflared-linux-amd64.deb
   3  cloudflared --version
   4  cloudflared tunnel login
   5  cloudflared tunnel create media-portal   
   6  sudo mkdir -p /etc/cloudflared
   7  sudo nano /etc/cloudflared/config.yml
   8 cloudflared tunnel route dns media-portal vsmetgud.online   
   
   cloudflared tunnel run media-portal-tunnel

   cloudflared tunnel --config /etc/cloudflared/config.yml run media-portal-tunnel
   -----------------------------------------------------------------------------
   cloudflared tunnel create media-portal
      Tunnel credentials written to /home/vboxuser/.cloudflared/4f615c1f-bbd8-4265-a837-617a30e3fb87.json. cloudflared chose this file based on where your origin certificate was found. Keep this file secret. 

To revoke these credentials, delete the tunnel.

Created tunnel media-portal with id 4f615c1f-bbd8-4265-a837-617a30e3fb87
-----------------------------------------------------------------------------
   9  sudo nano /etc/cloudflared/config.yml


   10 TO ACCESS DOMAIN RUN this below command on K8S CLUSTER
    
ON MASTERNODE ----> helm/mediaportal ----> and execute below commands:

    helm upgrade media-portal .

    helm upgrade --install media-portal .
    
    kubectl rollout restart deployment media-portal

    kubectl get pods -A

    kubectl delete pods --all -A
---------------------------------------------------------------------
    cloudflared tunnel run media

    Verify Tunnel Route :  Run this to confirm DNS routing:

    cloudflared tunnel list
    cloudflared tunnel info media

    sudo nano /etc/sysctl.conf

    ADD:
         net.core.rmem_max = 7500000
         net.core.wmem_max = 7500000
   
   Apply:
   
    sudo sysctl -p     
-----------------------------------------------------------------------------

9️⃣ Important Next Step

Right now you are running tunnel manually.

Better run it as system service so it auto starts after reboot.

sudo cloudflared service install
sudo systemctl start cloudflared
sudo systemctl enable cloudflared
------------------------------------------------------------------------------------

ADDED CLOCK AT THE TOP OF THE DASHBOARD


Manually install METRICS SERVER IN KUBERNETES CLUSTER
Install Metrics Server:

kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml

kubectl patch deployment metrics-server -n kube-system \
--type='json' \
-p='[
{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}
]'


-------------SONARQUBE------------------

http://192.168.56.103:9000/

admin / admin123

SONARQUBE project token: sqp_2e01cc6544f6b8e63d5ab48293fb1746239423fa

client secret: 851746c1c90b62e72063723d9ed53c48bd7e3dc8
   (You will paste this into SonarQube later.)

privete key:
Private key
SHA256:3vHBrafcxpIVWuYlr3HEKYpt9lY8MAYYzlwqKCFeuKY=
Added now by vijaysmetgud

Skip to content
Settings
Developer Settings
Registration successful. You must generate a private key in order to install your GitHub App.
Settings Developer settings GitHub Apps vsmetgud-sonarqube
About
Owned by: @vijaysmetgud

App ID: 3649546

Using your App ID to get installation tokens? You can now use your Client ID instead.

Client ID: Iv23liPXGD5XX3HKyDaH

GitHub Apps can use OAuth credentials to identify users. Learn more about identifying users by reading our integration developer documentation.

Client secrets:  851746c1c90b62e72063723d9ed53c48bd7e3dc8
You need a client secret to authenticate as the application to the API.

Basic information
GitHub App name
vsmetgud-sonarqube
The name of your GitHub App.

 Markdown supported
Write
Preview
GitHub App Name
Homepage URL
http://192.168.56.103:9000
The full URL to your GitHub App’s website.

Identifying and authorizing users
The full URL to redirect to after a user authorizes an installation.
Read our Callback URL documentation for more information.

Callback URL
http://192.168.56.103:9000/oauth2/callback/github
 Request user authorization (OAuth) during installation
Requests that the installing user grants access to their identity during installation of your App



-------------------------THANK YOU GOOD BYE----------------------------------


TO RUN THE SQLITE DATABASE (To know the ubique visitors count)


sudo systemctl start sqlite
sudo systemctl enable sqlite
------------------------------------------------------------



http://localhost:3000/theatre-player

http://localhost:5173

window.open("http://localhost:5173")

---------------------------------
TO RUN THEATRE PLAYER

npm run dev -- --host

---------Make it always run------------

sudo npm install -g pm2

cd ~/vsmetgud-media-portal/theatre-player

pm2 delete 1

pm2 start "npm run dev -- --host" --name theatre-player

pm2 list
pm2 restart theatre-player --update-env

open:  http://192.168.56.103:5173/

Make it auto-start after reboot

Run:  pm2 startup

It prints a command like:

sudo env PATH=... pm2 startup systemd -u vboxuser --hp /home/vboxuser

Copy-paste that exact command.

Then save process list:
pm2 save

Now after VM reboot:theatre player auto starts

Useful commands

Check running apps:

pm2 list

Logs:

pm2 logs theatre-player

Restart:

pm2 restart theatre-player

Stop:

pm2 stop theatre-player

Delete service:

pm2 delete theatre-player


Better production way (later)

Eventually you should not use Vite dev server in production.

Later we’ll do:

npm run build

and serve static files through your existing Node/NGINX media portal so it runs on:

/media/theatre-player

without needing port 5173.

For now, PM2 is the fastest permanent fix

--------------------------THANK YOU GOOD BYE----------------------------------



------AUTOMATE CLOUD FLARE TUNNEL RUN  WITHOUT MANUAL COMMAND-----------------


sudo cloudflared service install

sudo systemctl enable cloudflared
sudo systemctl start cloudflared

sudo systemctl status cloudflared


sudo cat /etc/systemd/system/cloudflared.service
inside service file you shouldsee new token in the line
ExecStart=/usr/bin/cloudflared tunnel run --protocol http2 --token eyJhIjoiNjk1MmVlOTc0ZTU3ZmY3MzgyZGI4ZDczNjY5YzE3ODMiLCJ0IjoiNTE0MTY2MTctNzVkMS00ODM0LWFjNDUtMjEyYWFmODVjODk0IiwicyI6IldKNXlzUkltMTB0WWpWdXR4ak9OaFFEQ2kxNSt2VmgzR3o3blEyZURqZ0U9In0=

after save run these commands below:

sudo systemctl daemon-reload
sudo systemctl enable cloudflared
sudo systemctl restart cloudflared
sudo systemctl status cloudflared



4. Check logs

If something fails:

sudo journalctl -u cloudflared -f

or:

sudo systemctl status cloudflared

This is the fastest way to see tunnel errors.

5. Reboot test

Run:

sudo reboot

After login:

sudo systemctl status cloudflared

You should see:

active (running)

without running:

cloudflared tunnel run media

manually.

--------------FFMPEG-----

sudo apt update
sudo apt install -y ffmpeg
ffmpeg -version
pm2 restart all

Added new features
----------------------
If ffprobe isn't installed:

sudo apt install ffmpeg ----->To play videos Smoothly without buffering and stuck issues
--------------------------------------------------------------------------

FIX HELM UPDATION ISSUES:------>>>>
--------------------------

helm upgrade --install media-portal . \
  --set image.repository=vsmetgud/media-portal \
  --set image.tag=efd331ab54077b34a7232f93fe018c13ca77fee3

  helm get values media-portal --all | grep -A4 "^image:"

  kubectl rollout restart deployment/media-portal

  kubectl get deployment media-portal \
  -o jsonpath='{.spec.template.spec.containers[0].image}{"\n"}'

  kubectl rollout status deployment/media-portal

  kubectl get pods -l app=media-portal \
  -o custom-columns='POD:.metadata.name,IMAGE:.spec.containers[0].image,READY:.status.containerStatuses[0].ready,STATUS:.status.phase'


  -----------------------------------------------------------------


  OLD_POD=$(kubectl get pods -l app=media-portal \
  --field-selector=status.phase=Running \
  -o jsonpath='{.items[0].metadata.name}')

OLD_IMAGE=$(kubectl get pod "$OLD_POD" \
  -o jsonpath='{.spec.containers[0].image}')

echo "Working pod: $OLD_POD"
echo "Working image: $OLD_IMAGE"

kubectl set image deployment/media-portal \
  media-portal="$OLD_IMAGE"

kubectl rollout status deployment/media-portal --timeout=120s

Local server admin password
---------------------------
Copy `.env.example` to `.env` and set `ADMIN_PASSWORD` to the password for the
portal admin account. The local `.env` file is ignored by Git. Configure the
same environment variable in the server environment when deploying.