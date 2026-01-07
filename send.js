const AWS = require('aws-sdk');
const fs = require('fs');
const csv = require('csv-parser');

// 1. CONFIGURE AWS
AWS.config.update({
    accessKeyId: 'YOUR_ACCESS_KEY_ID',     // PASTE YOUR NEW KEY HERE
    secretAccessKey: 'YOUR_SECRET_KEY',    // PASTE YOUR NEW SECRET HERE
    region: 'us-east-1'
});

const ses = new AWS.SES({ apiVersion: '2010-12-01' });

// 2. CONFIGURE YOUR EMAIL
const SENDER_EMAIL = '"w3Develops.org" <team@w3develops.org>';
const SUBJECT = 'Congratulations! You’ve been accepted into W3Develops Cohorts';
const CSV_FILENAME = 'emails.csv'; 

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function cleanEmail(email) {
    if (!email) return null;
    return email.replace(/[^a-zA-Z0-9@._-]/g, '').trim();
}

async function sendEmail(recipientEmail) {
    if (!recipientEmail || recipientEmail.length < 5) return;

    const params = {
        Source: SENDER_EMAIL,
        Destination: { ToAddresses: [recipientEmail] },
        Message: {
            Subject: { Data: SUBJECT },
            Body: {
                Html: {
                    Data: `
                        <p><strong>Congratulations!!</strong> You have been accepted into a W3Develops Cohorts session and are eligible to join a remote developer team!</p>
                        
                        <p><strong>Reminder - What is W3Develops Cohorts?</strong><br>
                        W3Develops Cohorts is building a global collaboration capital for tech-learners. Here is what we do: put motivated people with similar goals together in an environment that gives them the opportunity to level-up in a way they couldn't otherwise. We place developers, designers, data scientists and digital marketers in teams to learn/build!</p>
                        
                        <p><strong>A Roadmap of What's Next:</strong></p>
                        <ol start="0">
                            <li><strong>Do something nice for yourself this week</strong>, you deserve it! You went out of your way to get involved in a level-up community of coders. It takes a certain ambition and initiative to do that.</li>
                            <li>Your Cohort session begins on the 1st of the month. Your remote developer team will be launched a week later, and the cohort will last 5-12 weeks.</li>
                            <li><strong>Create your username on Discord:</strong> <a href="https://discord.com/invite/ckQ52gA">https://discord.com/invite/ckQ52gA</a></li>
                            <li><strong>Read the Cohort Handbook:</strong> <a href="https://medium.com/w3develops/w3develops-cohorts-handbook-b25ed1fd7685">https://medium.com/w3develops/w3develops-cohorts-handbook-b25ed1fd7685</a><br>
                            You have a few weeks so be sure to go through the Handbook thoroughly so you're prepared for this adventure! It has everything you need to prepare.</li>
                            <li><strong>Sign the Builder's Pledge:</strong> If you haven't filled the <a href="https://docs.google.com/forms/d/e/1FAIpQLSfVhZc5NRN4mpHDZQatF--UFUFCb_qTEGL5YnXtWkH3JP0XzQ/viewform">form</a> out yet, no worries you can still do so! If you're worried it didn't go through, check for the submission confirmation (it sends you an email confirmation once it has been submitted).</li>
                        </ol>
                        
                        <p><strong>Additional Info:</strong><br>
                        A) <a href="https://docs.google.com/spreadsheets/d/12Amc63JSnCutrnPaYPmBUmvPbZNioMCfZ7388fy1nOQ/edit?gid=0#gid=0">Cohort Schedule</a><br>
                        B) <a href="https://github.com/w3develops/cohort-wiki/wiki">Wiki</a><br>
                        C) <a href="https://github.com/w3develops/pmrok">PMRoK</a></p>
                        
                        <p>I can’t wait for the 1st! Until then, happy coding!</p>
                        
                        <p><em>P.s. If you can no longer commit to the cohort, please reply to this email to kindly let me know.</em></p>
                        
                        <p>Best,<br>
                        <strong>Jonathan Founder | W3Develops</strong></p>
                        
                        <p style="color: #555;"><em>“Learn to work together - collaboration will be enormously important in the way forward.”</em><br>
                        --Alain Dehaze, CEO, Adecco Group</p>
                    `
                }
            }
        }
    };

    try {
        await ses.sendEmail(params).promise();
        console.log(`✅ Sent to: ${recipientEmail}`);
        return true;
    } catch (error) {
        console.error(`❌ Failed to send to '${recipientEmail}': ${error.message}`);
        return false;
    }
}

async function processCSV() {
    const emails = [];
    fs.createReadStream(CSV_FILENAME)
        .pipe(csv())
        .on('data', (row) => {
            let rawEmail = row.email || Object.values(row)[0];
            const cleaned = cleanEmail(rawEmail);
            if (cleaned && cleaned.includes('@')) {
                emails.push(cleaned);
            }
        })
        .on('end', async () => {
            console.log(`Found ${emails.length} clean emails. Sending...`);
            for (let i = 0; i < emails.length; i++) {
                await sendEmail(emails[i]);
                await sleep(150); // Slightly increased buffer for safety
            }
            console.log('Done!');
        });
}

// TEST RUN: uncomment this when you want to send a test email to yourself. and when you do make sure ProcessCSV is commented out
/**(async () => {
    console.log("Running a single test email...");
    await sendEmail('w3develops@gmail.com'); 
    console.log("Test complete. Check your inbox!");
})();**/

processCSV(); // Keep this commented out until you are happy with the test! an recomment it out when you uncomment the test run above
