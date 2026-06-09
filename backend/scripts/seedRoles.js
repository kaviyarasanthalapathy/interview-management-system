const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Role = require('../models/Role');
const User = require('../models/User');
const itRoles = require('../data/itRoles');

const path = require('path');
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const seedRoles = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log('Connected to DB');

        // Get an admin user
        let admin = await User.findOne({ role: 'admin' });
        if (!admin) {
            console.log('No admin found, getting any user');
            admin = await User.findOne();
        }

        if (!admin) {
            console.log('No user found to set as createdBy. Please create a user first.');
            process.exit(1);
        }

        let addedCount = 0;

        for (const [category, roles] of Object.entries(itRoles)) {
            // Need to map category to exact ENUM if necessary.
            // ENUM: ['Software Development', 'Data', 'AI', 'Cloud', 'DevOps', 'Security', 'Testing', 'Design', 'Management', 'Infrastructure']
            let mappedCategory = category;
            if (category === 'Data & AI') {
                // Let's check roles inside and assign Data or AI
                // Actually the enum doesn't have "Data & AI", so we need to map them manually
            }

            for (const r of roles) {

                let cat = category;
                if (category === 'Data & AI') {
                    if (r.role.includes('AI') || r.role.includes('ML') || r.role.includes('Data Scientist')) {
                        cat = 'AI';
                    } else {
                        cat = 'Data';
                    }
                } else if (category === 'Cloud & DevOps') {
                    if (r.role.includes('DevOps') || r.role.includes('SRE')) {
                        cat = 'DevOps';
                    } else {
                        cat = 'Cloud';
                    }
                } else if (category === 'Cybersecurity') {
                    cat = 'Security';
                } else if (category === 'UI/UX & Design') {
                    cat = 'Design';
                } else if (category === 'Testing & Quality') {
                    cat = 'Testing';
                }

                const exists = await Role.findOne({ roleName: r.role });
                if (!exists) {
                    await Role.create({
                        roleName: r.role,
                        category: cat,
                        requiredSkills: r.skills,
                        createdBy: admin._id
                    });
                    addedCount++;
                }
            }
        }

        console.log(`Successfully added ${addedCount} roles`);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedRoles();
