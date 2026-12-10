import { Router } from "express";
import Workspace from "../models/Workspace.js";

const router = Router();

router.post("/add", async (req, res) => {
    const content =req.body?.content;
    let workspaceName=conetent?.name;
    let userId=content?.userId;
    let result= await Workspace.create({name:workspaceName,userId:userId});
    if(result)
    {
        let MapResult= await Map.create({userId:userId,workspaceId:result._id,role:"admin"});
        if(MapResult)
        {
            res.json({message:"Workspace created successfully",result});
        }
    }
    res.status(400).json({message:"Workspace creation failed"});
});
 router.post("/addUser/:workspaceId",async(req,res)=>{
    const content=req.body?.content;
    const email=content?.email;
    const result=await User
 })


export default router;