import { IJwtPayload } from '../modules/auth/interface';


declare global{
    namespace Express{
        interface Request{
            user?:IJwtPayload;
        }
    }
}