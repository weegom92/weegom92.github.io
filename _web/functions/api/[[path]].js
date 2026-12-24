import {api} from '../../server/api.js';
export const onRequest=({request,env})=>api(request,env);
