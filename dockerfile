FROM node:18

# Establecer el directorio de trabajo
WORKDIR /app

# Copiar package.json y package-lock.json
COPY package*.json ./

# Instalar dependencias
RUN npm install

# Instalar http-server globalmente
RUN npm install -g http-server

# Copiar el resto de los archivos de la aplicación
COPY . .

# Exponer el puerto
EXPOSE 80

# Comando para iniciar el servidor
CMD ["http-server", "-p", "80"]