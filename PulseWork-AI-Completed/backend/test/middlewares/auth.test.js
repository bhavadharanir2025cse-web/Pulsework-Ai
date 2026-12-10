
import requireAuth from "../../middlewares/auth.js";
import {} from "@jest/globals";

describe("Testing Authentication requirement middleware",()=>
{
        let req;
        let res;
        let next;
        

        
        req={
            headers: {}
        };

        beforeAll(()=>{
       res={
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
       }

       next=jest.fn();
    });

       
        test("Auth head is missing",()=>{
            requireAuth(req,res,next);
            expect(res.status).toBe(401);
            expect(res.json).toHaveBeenCalledWith({message:"Login required"});
            expect(next).not.toHaveBeenCalled();

        })

        test("Auth token structure is invalid",()=> 
        {   

            req={
                headers:{
                    authorization: "tokenGoesHere"
                }
            }
            requireAuth(req,res,next);
            expect(res.status).toBe(401);
            expect(res.json).toHaveBeenCalledWith({message:"Login required"});
            expect(next).not.toHaveBeenCalled();

        })

        test("Auth token structure is invalid",()=> 
        {   

            req={
                headers:{
                    authorization: "Bearer tokenGoesHere"
                }
            }
            requireAuth(req,res,next);
            expect(res.status).toBe(401);
            expect(res.json).toHaveBeenCalledWith({message:"Login required"});
            expect(next).not.toHaveBeenCalled();

        })
        test("Auth token is valid",()=> 
        {    
             let token ='rtyuiopghjkoiuytr4rfvbn';

            req={
                headers:{
                    authorization: "Bearer ${token}"
                }
            }
            requireAuth(req,res,next);
            expect(next).not.toHaveBeenCalledTimes(1);

        })
    
    })
