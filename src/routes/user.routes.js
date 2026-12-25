import express from 'express'
const routes = express.Router();
import {validate} from '../middleware/validate.js'
import {UserRequestSchema,UserLoginRequestSchema,UserRequestUpdateSchema} from '../validators/user.validator.js'
import {UserSignup,Userlogin,UserDetailsUpdate,userDetails} from '../controllers/user.controller.js';
import {verifyJWTToken} from '../utils/jwt.js'

routes.use('/signup',validate(UserRequestSchema),UserSignup)

routes.use('/login',validate(UserLoginRequestSchema),Userlogin)

routes.use('/UserDetailsUpdate',validate(UserRequestUpdateSchema),verifyJWTToken,UserDetailsUpdate)


routes.use('/userDetails',verifyJWTToken,userDetails)

export default routes