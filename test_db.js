const mongoose = require('mongoose');
const Application = require('./backend/models/Application');
const Job = require('./backend/models/Job');

mongoose.connect('mongodb://localhost:27017/job-matcher', { useNewUrlParser: true, useUnifiedTopology: true })
    .then(async () => {
        try {
            const apps = await Application.find().populate('jobId', 'title company location salary');
            console.log("Total apps:", apps.length);
            for (const app of apps) {
                if (!app.jobId) {
                    console.log(`App ${app._id} has NO jobId payload (possibly deleted)`);
                } else {
                    console.log(`App ${app._id} -> Job ${app.jobId._id} (${app.jobId.title})`);
                }
            }
        } catch (err) {
            console.error("Error:", err);
        } finally {
            mongoose.disconnect();
        }
    });
