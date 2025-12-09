import express from 'express'
import "dotenv/config"
import cors from 'cors'
import { connectDB } from './DB/connectDB.js'
import userRouter from './routes/userRoutes.js'
import commentRouter from './routes/commentRoute.js'
import postRouter from './routes/postRoutes.js'

const app = express()

await connectDB()

app.use(cors())
app.use(express.json())

app.get('/', (req, res)=>{
    res.send("hello world")
})

app.use('/api/v1/user', userRouter)
app.use('/api/v1/posts', postRouter)
app.use("/api/v1/comments", commentRouter);
 
const PORT = process.env.PORT || 3000 

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
