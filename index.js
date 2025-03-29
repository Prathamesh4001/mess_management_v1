const express = require("express");
const admin = require("firebase-admin");
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors({
  origin: '*', // Or set to specific origin like 'http://your-frontend-url.com'
}));

const credentialsBase64 = "ew0KICAidHlwZSI6ICJzZXJ2aWNlX2FjY291bnQiLA0KICAicHJvamVjdF9pZCI6ICJsZWFyaW5nZmlyZWJhc2UtMmE3NWYiLA0KICAicHJpdmF0ZV9rZXlfaWQiOiAiYWFiZDdhNjc3OTRhZmQ2NWI0YWRiM2QzZTU4OWEyZDUwZjA3YmU0YyIsDQogICJwcml2YXRlX2tleSI6ICItLS0tLUJFR0lOIFBSSVZBVEUgS0VZLS0tLS1cbk1JSUV2UUlCQURBTkJna3Foa2lHOXcwQkFRRUZBQVNDQktjd2dnU2pBZ0VBQW9JQkFRQ2xRZUczdnRCR1Y3d1VcbkVCOE1ITDhRNUVwVm5PR1cwUHo5ZWIzcEtzcjlnQ0M0SUZBaVdvdmZiZ2d6ZDRGN1d2VHlOK09IUmVlRmkwV2xcbkpDYStGZm5uNks5WmsvdnEvU01WRlQ5SkE0QW96OWQ1Uk9FQUhJSUxHdm0weEh2Z0R5dmZCeldLMVFxcktpRFBcbnZjLzN2Zno5RVA0SzZuUlhBdnNDU2xKSHRSUFc4em1PRzRkK3A5T0hlbWxiMGdob2ZpSWlPeHgvUE5TdGhvc2hcblhXZ1BnTnF6TFZUTDBGb3JqNitOa014bC84SGNaVU4wcVZzM210L0hWcXM1ZjZsTC9pYnpwT1h2L0RkVVZ5bVJcbklBZkxqR1ViaER6MzJrRVN6TmVJTHRuT2ljcVhmbUVlMWp4OXRqYkJsSmxlTi9nQ2Z0U0RjRW5rNXJZVkV5WnVcbld3TUxHdzQ1QWdNQkFBRUNnZ0VBRHRUVGx1dlJZZXJJVnEyZXQ3WFJ3UWlZRWtodTU1dndoS2c3THRTNEhKbTFcbjlnaHlZSzdyTEQyQ0QycHJqTUJjU092U3FBYVNVWVl2RlRQaUpUK3dLc3ZUaHZEVTFHRnRGMXlOampZNTk0KzFcbnVTekJHOE16T1o5dFp6ZVdIWVVIRFRCbXNnUE9QZy9kRzMvZnpRNTRTTmNRVWJiNmczK2hPdktrSVVyalViQmtcbkR3K2cxZ1lkRDkwQVkzWmU2TWpEVVVXUUY5dWNKQ3VHWVd1cTVwUTgzb1lBaUlFdEgxRk9INkN1Rkc4ZkdMSzJcbkV0RkxJUnM1VEwvLy9pM2hic242aGtra2pPNUxSOFRKSFBRY1pLSXMrZDVmajZBbFlrNEJwaTlUTnUxZXFLOHdcbkNNZ281cWY2KytCU1dieVZDNlJJVGQ3bmgvRUFJWllsT2tBMFZ2WUMvUUtCZ1FEQnpOZ3o3VVZkNVhaL1A2Z2hcbkpTTVVGckNXaVRTamk4TG5XWXJsaDVqNkFWOFVTMnd5SXpiTEtSYWNQZ0R4YktlNjlsQ1orb2JVU0UrRW9rSGNcbnVWTmV3YzRMYmt3encvcloydlAzRDN3d2JOYXlkSThlVmJWdnU1dTFJSCtUWGV4V2s2WjcrQkd5OFVqTHJxdk5cbk14SmdwWFFBSk9EeGpaSm1MRko2RkNzSVpRS0JnUURhUytGWXNubnRKQ1BKQXVBbFdCRGFKQUhPMWRrQzdldGFcbmlBQ2h2N3NTVDl3R1pXV2VxMi9CaFh6L1RsSWVZc0cxNlBuK1Z5VWNUd1N1V0w3cm9aRTFhR2FacHVXWUh2ekVcbitsVWpLdCtqZTVqOVhQTkgrZGh3UHRQZVdCNXphcmRkWWdsZHkzalBiQUNnZU45eks3bUphbnY0cTdURCtIZ3lcbkZ2Mllkb1p2UlFLQmdHNU0zRENSdG8wK2NEYjBVQWl0VGsyOHJEekJVb2hTbjFkMUN5eWdCRjBtTXFzbVVpb25cbkNLU1FlaUhxMkRhUUZOYkFJaGZCRXNQM2MrcVZQczhWVzNIdTlBcGxlRkZ1RlhPd3ZuRzdDbisxTW16WEVpMjlcbnNrb3BpUEdKMFpKYVBvejM5Q1ZTaHlCRlc1MHhpTzU5UnRSaTFxYk9Wb2lrZnRKUUg1RURzWXBSQW9HQWNqbmtcbmQ5b2tUTDl0YmtCdjgzcUtqdXJxZTBXUklhUkhVLzc0ZmFyckE2RUFHK1N3OFA3NklvUnNMTmZaeG9hY29FaUJcbmorSWZ6QmxZOUxZQmFTRUk3NjVxaVpvNFo0cEhiL2NoMTU0V21lQVI1UG5mWDFsUU5TUGJEMnlDdXBncnpOU0FcbjNEQ2RUY1JRNjZkMEhUclRBaUhUTHdNQ09zMW9iNlZ5RzNaaDBCVUNnWUVBdmNWM3ZpZDdpaXhBemtPMU9BdkxcblNNc2pwaVFTekJDb0cyZjM3anZaQTh4WHBRcGJYVFlsUVdwaUV4YTFCT3NEeEFYKzJIWE85VkNsK1F5NS9MQzZcbkt1ZkJicVJlbVhyR1pyNFJoR3poNXNBeDBscGNFY1RMQXBXTXRvMXFrZkptTkMrcUlxdDlGZFBSMW5qYnhqYUdcbkRGaTR5V092YTFYb29GSWVGM3NkbUZrPVxuLS0tLS1FTkQgUFJJVkFURSBLRVktLS0tLVxuIiwNCiAgImNsaWVudF9lbWFpbCI6ICJmaXJlYmFzZS1hZG1pbnNkay1rODNiYkBsZWFyaW5nZmlyZWJhc2UtMmE3NWYuaWFtLmdzZXJ2aWNlYWNjb3VudC5jb20iLA0KICAiY2xpZW50X2lkIjogIjEwMTMxNzQ2MTgxNzA4NTkxODMxNCIsDQogICJhdXRoX3VyaSI6ICJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20vby9vYXV0aDIvYXV0aCIsDQogICJ0b2tlbl91cmkiOiAiaHR0cHM6Ly9vYXV0aDIuZ29vZ2xlYXBpcy5jb20vdG9rZW4iLA0KICAiYXV0aF9wcm92aWRlcl94NTA5X2NlcnRfdXJsIjogImh0dHBzOi8vd3d3Lmdvb2dsZWFwaXMuY29tL29hdXRoMi92MS9jZXJ0cyIsDQogICJjbGllbnRfeDUwOV9jZXJ0X3VybCI6ICJodHRwczovL3d3dy5nb29nbGVhcGlzLmNvbS9yb2JvdC92MS9tZXRhZGF0YS94NTA5L2ZpcmViYXNlLWFkbWluc2RrLWs4M2JiJTQwbGVhcmluZ2ZpcmViYXNlLTJhNzVmLmlhbS5nc2VydmljZWFjY291bnQuY29tIiwNCiAgInVuaXZlcnNlX2RvbWFpbiI6ICJnb29nbGVhcGlzLmNvbSINCn0NCg=="
require('dotenv').config();

const serviceAccount = JSON.parse(
  Buffer.from(credentialsBase64, "base64").toString("utf-8")
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: process.env.DATABASE_URL,
});

const db = admin.database();


// app.patch("/update_token", async(req, res) => {
//   try {
//     const { reg_no, token } = req.body;

//     // Ensure token is a valid number
//     const tokenValue = Number(token);

//     if (isNaN(tokenValue)) {
//       return res.status(400).json({ message: "Invalid token value" });
//     }

//     const ref = db.ref("members");
//     const newUser = ref.child(reg_no);
//     console.log("newuser ",newUser);
//     // Update token by decreasing it by 1
//     await newUser.update({ "token": tokenValue - 1 });

//     res.status(200).json({ message: "Token updated successfully", id: newUser.key });
//   } catch (error) {
//     console.error("Error during data updating:", error);
//     res.status(500).json({ message: "Failed to update data", error: error.message });
//   }
// });


// app.patch('/update/:id', async (req, res) => {
//   try {
//     const docId = req.params.id;
//     console.log("id ",docId);
    
//     const updateData = req.body; // Ensure this is correctly structured

//     console.log("Update Data:", updateData);

//     await db.collection('members').doc(docId).update(updateData);
    
//     res.status(200).json({ message: "Document updated successfully" });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// });

app.patch('/update/:id', async (req, res) => {
  try {
      const { id } = req.params;
      const updateData = req.body;
      const token = updateData.token;
      console.log("token ",token);
      console.log("id ",id);
      console.log("updateData ",updateData);

      const userRef = db.ref(`members/${updateData.reg_no}`);

      // Check if the user exists before updating
      const snapshot = await userRef.once("value");
  
      if (!snapshot.exists()) {
        return res.status(404).json({ error: "User not found" });
      }

      // Update only the token field
      await userRef.update({ token });
  
      return res.status(200).json({ message: "Token updated successfully" });

  } catch (error) {
      console.error("Error updating data:", error);
      res.status(500).json({ error: "Failed to update data" });
  }
});

app.post("/members", async (req, res) => {
  try {
    const { end_date, name, reg_no, start_date, token } = req.body;
    const ref = db.ref("members");

    // Push new data
    const newUser = ref.push();
    await newUser.set({
      end_date: end_date,
      name: name,
      reg_no: reg_no,
      start_date: start_date,
      token: token,
      createdAt: new Date().toISOString(),
    });

    res
      .status(200)
      .json({ message: "Data added successfully", id: newUser.key });
    // res.send('post request');
  } catch (error) {
    console.error("Error adding data:", error);
    res
      .status(500)
      .json({ message: "Failed to add data", error: error.message });
  }
});

app.get("/members", async (req, res) => {
  try {
    const snapshot = await db.ref("members").once("value");
    const membersData = snapshot.val();

    if (membersData) {
      const membersArray = Object.keys(membersData).map(key => ({
        id: key,
        ...membersData[key],
      }));
      res.status(200).json(membersArray);
    } else {
      res.status(200).json([]);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`server is starting on port ${PORT}`);
});
