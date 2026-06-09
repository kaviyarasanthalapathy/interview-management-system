const mongoose = require('mongoose');
const Application = require('./backend/models/Application');
require('dotenv').config({ path: './backend/.env' });

async function setup() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        let app = await Application.findOne({ status: 'Under Review' });
        if (!app) {
            app = await Application.findOne();
            if (app) {
                app.status = 'Under Review';
                await app.save();
                console.log('Set app to Under Review');
            } else {
                console.log('No applications in DB.');
            }
        } else {
            console.log('App in Under Review already exists.');
        }
        await mongoose.disconnect();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

setup();
