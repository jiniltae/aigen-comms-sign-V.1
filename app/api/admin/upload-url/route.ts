import {NextRequest,NextResponse} from 'next/server';
import {isAdmin,unauthorized} from '@/lib/auth';
import {S3Client,PutObjectCommand} from '@aws-sdk/client-s3';
import {getSignedUrl} from '@aws-sdk/s3-request-presigner';
import {randomUUID} from 'node:crypto';

export const runtime='nodejs';
const MAX_SIZE=8*1024*1024;
export async function POST(req:NextRequest){
 if(!await isAdmin())return unauthorized();
 const origin=req.headers.get('origin');
 if(origin&&origin!==req.nextUrl.origin)return NextResponse.json({error:'Invalid origin'},{status:403});
 let body:{name?:string;size?:number;type?:string};
 try{body=await req.json();}catch{return NextResponse.json({error:'Invalid JSON'},{status:400});}
 const {size,type}=body;
 if(!Number.isInteger(size)||!size||size>MAX_SIZE||!['image/jpeg','image/png','image/webp'].includes(type||''))
   return NextResponse.json({error:'Invalid file size or type (max 8MB)'},{status:400});
 const ext=type==='image/jpeg'?'jpg':type==='image/png'?'png':'webp';
 const {S3_BUCKET,S3_REGION,S3_ENDPOINT,S3_ACCESS_KEY_ID,S3_SECRET_ACCESS_KEY,S3_PUBLIC_BASE_URL}=process.env;
 if(!S3_BUCKET||!S3_REGION||!S3_ACCESS_KEY_ID||!S3_SECRET_ACCESS_KEY||!S3_PUBLIC_BASE_URL)
   return NextResponse.json({error:'Storage not configured'},{status:503});
 const key=`projects/${randomUUID()}.${ext}`;
 const s3=new S3Client({region:S3_REGION,endpoint:S3_ENDPOINT||undefined,credentials:{accessKeyId:S3_ACCESS_KEY_ID,secretAccessKey:S3_SECRET_ACCESS_KEY},forcePathStyle:!!S3_ENDPOINT});
 const uploadUrl=await getSignedUrl(s3,new PutObjectCommand({Bucket:S3_BUCKET,Key:key,ContentType:type,ContentLength:size,CacheControl:'public,max-age=31536000,immutable'}),{expiresIn:300});
 return NextResponse.json({uploadUrl,url:`${S3_PUBLIC_BASE_URL.replace(/\/$/,'')}/${key}`,key});
}
