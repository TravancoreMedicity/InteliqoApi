const { Server } = require("socket.io");

exports.WSIO = (server) => {
    return new Server(server, {
        cors: {
            origin: [
                "http://192.168.11.42:3000",
                "http://192.168.22.8:3000",
                "http://192.168.22.4:3000",
                "http://tm.medicity.co.in",
                "http://192.168.10.88",
                "http://localhost:3000",
                "http://travancoremedicity.in:8536"
            ],
            methods: ["GET", "POST", "PUT", "PATCH", "DELETE"]
        }
    });
};


exports.connection = (io) => {

    io.on("connection", (socket) => {

     //   console.log("User connected:", socket.id);

        socket.on("disconnect", () => {
          //  console.log("User disconnected:", socket.id);
        });

    });

};