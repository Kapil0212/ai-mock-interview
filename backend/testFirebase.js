import db from "./config/firebase.js";

async function testConnection() {
  try {
    const document = db
      .collection("connectionTests")
      .doc("test");

    await document.set({
      message: "Firebase connected successfully",
      createdAt: new Date().toISOString()
    });

    const snapshot = await document.get();

    console.log(snapshot.data());

    await document.delete();

    process.exitCode = 0;
  } catch (error) {
    console.error(
      "Firebase connection failed:",
      error.message
    );

    process.exitCode = 1;
  } finally {
    await db.terminate();
  }
}

testConnection();