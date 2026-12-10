import jwt from 'jsonwebtoken';
const requireAuth = (req, res, next) => {
    const  header =req.headers.authorization; // "Bearer <token>"
    console.log(header);
    if(!header || !header.startsWith("Bearer "))
    {
        return res.status(401).json({ error: "Unauthorized" });
    }
    try{
        const token=header.split(" ")[1]
        req.user=jwt.verify(token,'some-random-long-string');
        next();
    }
    
    catch(err)
    {
        res.status(401).json({message:"Invalid or expired token"});
    }
}


export default requireAuth;