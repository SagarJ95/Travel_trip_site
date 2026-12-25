

import bcrypt from 'bcrypt'
import {generateJWTToken} from '../utils/jwt.js'
import User from '../db/models/users.js'
import RefreshTokens from '../db/models/refresh_token.js'

const UserSignup = async(req,res)=>{
    try{
        const {first_name,last_name,email,mobile,password,confirm_password} = req.body;

        const checkEmailExist = await User.findOne({
                where: { email }
            })

        const checkMobileExist = await User.findOne({
                where: { mobile }
            })

         if(checkMobileExist){
            return res.status(409).json({
                message: "Mobile already used. Please try a different Mobile."
            });
        }

        if(checkEmailExist){
            return res.status(409).json({
                message: "Email already used. Please try a different email."
            });
        }

       

        if(password != confirm_password){
           return res.status(400).json({
                message: "Password and confirm password don't match."
            });
        }

        const passwordHash = await bcrypt.hash(password,10);

        const userinfo = await User.create({
            first_name,last_name,email,mobile,password:passwordHash
        })

        const id = userinfo.id;
        const { access_token, refresh_Token } =  generateJWTToken(id);
        
        await RefreshTokens.create({
            user_id: userinfo.id,
            token: refresh_Token,
            expires_at: new Date()
        })

        return res.status(200).json({
            message: "User registered successfully",
            data: [{
                id: userinfo.id,
                email: userinfo.email,
                name: userinfo.name,
                access_token: access_token,
                refresh_Token: refresh_Token
            }]
        })
        
    }catch(error){
       
        return res.status(500).json({
            message:error.message
        })
    }
}

const Userlogin = async(req,res)=>{
    try{
        const {email,password} = req.body;

        const user =await User.findOne({
                    where: { email }
                })

        if(!user){
            return res.status(409).json({
                message: "email doesn't exits."
            });
        }
       

        const match = await bcrypt.compare(
            password,
            user.password
        );

        if (!match) {
            throw new Error("Password Doesn't matched")
        }

        const token = generateJWTToken(user.id);

        await RefreshTokens.create({
            user_id: user.id,
            token: token.refresh_Token,
            expires_at: new Date()
        })

        return res.status(200).json({
            message:"Login Successfully",
            data: [{
                id: user.id,
                token: token
            }]
        })


    }catch(error){
       
        return res.status(500).json({
            message:error.message
        })
    }
}

const UserDetailsUpdate = async(req,res)=>{
    try{
        let {first_name,last_name,email,mobile}=req.body;

        const checkEmailExist = await User.findOne({
                where: { email }
            })

        const checkMobileExist = await User.findOne({
                where: { mobile }
            })

         if(!checkEmailExist){
            return res.status(409).json({
                message: "Email not found"
            });
        }  

         if(checkMobileExist){
            return res.status(409).json({
                message: "Mobile already used. Please try a different Mobile."
            });
        }
 
        const userinfo = await User.update({
            first_name,last_name,email,mobile
            },{
            where: {
                id: req.user.id
            }
        })

        

        return res.status(200).json({
            message: "User update successfully",
            data: [{
                email: email,
                name: `${first_name} ${last_name}`
            }]
        })
    }catch(err){
        return res.status(500).json({
            message:err
        })
    }
}

const userDetails = async(req,res)=>{
    try{
        let id=req.user.id
        const checkUserExist = await User.findOne({
                where: { id }
            })

         

         if(!checkUserExist){
            return res.status(409).json({
                message: "User not found"
            });
        }  


        const userinfoDetails = await User.findOne({
            where:{id}
        })

        

        return res.status(200).json({
            message:"User Details Found Successfully",
            data:[{
                first_name:userinfoDetails.first_name,
                last_name:userinfoDetails.last_name,
                email:userinfoDetails.email,
                mobile:userinfoDetails.mobile
            }]
        })
    }catch(err){
        return res.status(500).json({
            message:err
        })
    }
}

export {
    UserSignup,
    Userlogin,
    UserDetailsUpdate,
    userDetails
}