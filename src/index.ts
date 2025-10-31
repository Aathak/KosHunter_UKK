import express from 'express'
import cors from 'cors'
import kosroute from "./routers/kosroute"
import userroute from "./routers/userroute"
// import OrderRoute from './routers/orderrroute'
import path from 'path'
// import bodyParser from "body-parser";

const PORT: number = 4000
const app = express()
app.use(cors())
// app.use(bodyParser.json());
// app.use(bodyParser.urlencoded({ extended: true }));

app.use("/kos", kosroute)
app.use("/user", userroute)
// app.use(`/order`, OrderRoute)

app.use(express.static(path.join(__dirname, "..", "public")))

app.listen (PORT, () => {
    console.log(`[server]: Server is tunning at http://localhost:${PORT}`)
})