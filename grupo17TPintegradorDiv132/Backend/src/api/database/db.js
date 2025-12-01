import mysql from "mysql2/promise"

import enviroments from "../config/enviroments.js";

// extraemos el objeto database de enviroments
const {database} = enviroments;

console.log(database);

const connection = mysql.createPool({
    host: database.host,
    database: database.name,
    user: database.user,
    password: database.password
});

export default connection;