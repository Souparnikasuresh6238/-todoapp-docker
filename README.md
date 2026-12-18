# -todoapp-docker
Todo App using Docker, MongoDB, Backend and Frontend
mongo db \
\
sudo docker run -d \\\
&#x20; \--name mongodb_container \\\
&#x20; \--network todoapp-network \\\
&#x20; -p 27017:27017 \\\
&#x20; -e MONGO_INITDB_ROOT_USERNAME=mongoadmin \\\
&#x20; -e MONGO_INITDB_ROOT_PASSWORD=secret \\\
&#x20; -v mongo-data:/data/db \\\
&#x20; mongo:latest\
\
mongoexpress\
\
sudo docker run -d \\\
&#x20; \--name mongo_express_container \\\
&#x20; \--network todoapp-network \\\
&#x20; -e ME_CONFIG_MONGODB_SERVER=mongodb_container \\\
&#x20; -e ME_CONFIG_MONGODB_PORT=27017 \\\
&#x20; -e ME_CONFIG_MONGODB_ADMINUSERNAME=mongoadmin \\\
&#x20; -e ME_CONFIG_MONGODB_ADMINPASSWORD=secret \\\
&#x20; -e ME_CONFIG_MONGODB_AUTH_DATABASE=admin \\\
&#x20; mongo-express:latest\
\
backend container\
\
sudo docker run -d \\\
&#x20; \--name todoapp-backendcontainer \\\
&#x20; \--network todoapp-network \\\
&#x20; -p 5001:5000 \\\
&#x20; -e MONGO_URI="mongodb://mongoadmin:secret@mongodb_container:27017/todoapp?authSource=admin" \\\
&#x20; swathisgit/todoapp-backend:latest\
\
connection check\
&#x20;sudo docker logs todoapp-backendcontainer\
\
frontend \
sudo docker run -d \\\
&#x20; \--name todoapp-frontendcontainer \\\
&#x20; \--network todoapp-network \\\
&#x20; -p 80:80 \\\
&#x20; swathisgit/todoapp-frontend:latest\
\
\
check your result in : [http://ec2-ip](http://ec2-ip) i want to push this

