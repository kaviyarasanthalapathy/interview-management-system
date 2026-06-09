require('dotenv').config();
console.log('JWT_SECRET from .env:', process.env.JWT_SECRET ? 'DEFINED (Length: ' + process.env.JWT_SECRET.length + ')' : 'UNDEFINED');
if (process.env.JWT_SECRET) {
    console.log('First 3 characters:', process.env.JWT_SECRET.substring(0, 3));
}
