import { readFile } from 'node:fs/promises';
import { after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { deleteObject, getMetadata, ref, uploadBytes } from 'firebase/storage';

const projectId = 'demo-worldmotor-rules';
const firestorePort = 8085;
const storagePort = 9299;
const adminEmails = ['hasnainkhanhk6139@gmail.com', 'mrhk6139@gmail.com'];
const testImage = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
let environment;

function firestoreFor(email, emailVerified = true) {
  if (!email) return environment.unauthenticatedContext().firestore();
  return environment.authenticatedContext(email, {
    email,
    email_verified: emailVerified,
  }).firestore();
}

function storageFor(email, emailVerified = true) {
  if (!email) return environment.unauthenticatedContext().storage();
  return environment.authenticatedContext(email, {
    email,
    email_verified: emailVerified,
  }).storage();
}

function inquiryData(overrides = {}) {
  return {
    customerName: 'Test Customer',
    email: 'customer@example.com',
    phone: '+81 90 1234 5678',
    message: 'Please send details about this vehicle.',
    status: 'New',
    createdAt: serverTimestamp(),
    vehicleId: 'vehicle-test-001',
    vehicleName: 'Test Vehicle',
    vehicleInfo: { make: 'Toyota', model: 'Example', year: 2022, stockId: 'TEST-001' },
    ...overrides,
  };
}

before(async () => {
  environment = await initializeTestEnvironment({
    projectId,
    firestore: {
      host: '127.0.0.1',
      port: firestorePort,
      rules: await readFile(new URL('../firestore.rules', import.meta.url), 'utf8'),
    },
    storage: {
      host: '127.0.0.1',
      port: storagePort,
      rules: await readFile(new URL('../storage.rules', import.meta.url), 'utf8'),
    },
  });
});

beforeEach(async () => {
  await environment.clearFirestore();
  await environment.clearStorage();
});

after(async () => {
  await environment?.cleanup();
});

test('public visitors can read vehicle documents', async () => {
  await environment.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'vehicles/public-car'), { name: 'Public vehicle' });
  });
  const snapshot = await assertSucceeds(getDoc(doc(firestoreFor(null), 'vehicles/public-car')));
  assert.equal(snapshot.data().name, 'Public vehicle');
});

test('both authorized verified admins can create, read, update, and delete vehicles', async () => {
  for (const email of adminEmails) {
    const firestore = firestoreFor(email);
    const vehicle = doc(firestore, `vehicles/${email}`);
    await assertSucceeds(setDoc(vehicle, { name: 'Test vehicle' }));
    assert.equal((await assertSucceeds(getDoc(vehicle))).exists(), true);
    await assertSucceeds(updateDoc(vehicle, { name: 'Updated vehicle' }));
    await assertSucceeds(deleteDoc(vehicle));
  }
});

test('unauthorized accounts cannot create, update, or delete vehicles', async () => {
  await environment.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'vehicles/existing'), { name: 'Existing vehicle' });
  });
  const firestore = firestoreFor('not-an-admin@example.com');
  await assertFails(setDoc(doc(firestore, 'vehicles/new'), { name: 'New vehicle' }));
  await assertFails(updateDoc(doc(firestore, 'vehicles/existing'), { name: 'Changed' }));
  await assertFails(deleteDoc(doc(firestore, 'vehicles/existing')));
});

test('authorized accounts without verified email cannot manage vehicles', async () => {
  await environment.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'vehicles/existing'), { name: 'Existing vehicle' });
  });
  const firestore = firestoreFor(adminEmails[0], false);
  await assertFails(setDoc(doc(firestore, 'vehicles/new'), { name: 'New vehicle' }));
  await assertFails(updateDoc(doc(firestore, 'vehicles/existing'), { name: 'Changed' }));
  await assertFails(deleteDoc(doc(firestore, 'vehicles/existing')));
});

test('admin email claim must exist and be verified for Storage writes', async () => {
  const missingEmail = environment.authenticatedContext('missing-email', {
    email_verified: true,
  }).storage();
  const unverifiedAdmin = storageFor(adminEmails[0], false);
  await assertFails(uploadBytes(ref(missingEmail, 'vehicles/car-claim/no-email.jpg'), testImage, {
    contentType: 'image/jpeg',
  }));
  await assertFails(uploadBytes(ref(unverifiedAdmin, 'vehicles/car-claim/unverified.jpg'), testImage, {
    contentType: 'image/jpeg',
  }));
});

test('public visitors can create a valid inquiry', async () => {
  await assertSucceeds(setDoc(doc(firestoreFor(null), 'inquiries/public-inquiry'), inquiryData()));
});

test('invalid public inquiry documents are rejected', async () => {
  const firestore = firestoreFor(null);
  await assertFails(setDoc(doc(firestore, 'inquiries/missing-message'), inquiryData({ message: '' })));
  await assertFails(setDoc(doc(firestore, 'inquiries/bad-email'), inquiryData({ email: 'not-an-email' })));
  await assertFails(setDoc(doc(firestore, 'inquiries/extra-field'), inquiryData({ extra: 'not allowed' })));
});

test('public visitors cannot read, update, or delete inquiries', async () => {
  await environment.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'inquiries/private-record'), {
      customerName: 'Private Customer', status: 'New',
    });
  });
  const firestore = firestoreFor(null);
  const inquiry = doc(firestore, 'inquiries/private-record');
  await assertFails(getDoc(inquiry));
  await assertFails(getDocs(collection(firestore, 'inquiries')));
  await assertFails(updateDoc(inquiry, { status: 'Responded' }));
  await assertFails(deleteDoc(inquiry));
});

test('both authorized verified admins can read, update, and delete inquiries', async () => {
  await environment.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'inquiries/admin-record'), {
      customerName: 'Admin test', status: 'New',
    });
  });
  for (const email of adminEmails) {
    const firestore = firestoreFor(email);
    const inquiry = doc(firestore, 'inquiries/admin-record');
    await assertSucceeds(getDocs(collection(firestore, 'inquiries')));
    await assertSucceeds(updateDoc(inquiry, { status: 'In Progress' }));
    await assertSucceeds(deleteDoc(inquiry));
    await environment.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), 'inquiries/admin-record'), {
        customerName: 'Admin test', status: 'New',
      });
    });
  }
});

test('unauthorized accounts cannot read, update, or delete inquiries', async () => {
  await environment.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'inquiries/private-record'), {
      customerName: 'Private Customer', status: 'New',
    });
  });
  const firestore = firestoreFor('not-an-admin@example.com');
  const inquiry = doc(firestore, 'inquiries/private-record');
  await assertFails(getDoc(inquiry));
  await assertFails(getDocs(collection(firestore, 'inquiries')));
  await assertFails(updateDoc(inquiry, { status: 'Responded' }));
  await assertFails(deleteDoc(inquiry));
});

test('public visitors can read vehicle image files', async () => {
  await uploadBytes(ref(storageFor(adminEmails[0]), 'vehicles/car-1/photo.jpg'), testImage, {
    contentType: 'image/jpeg',
  });
  const metadata = await assertSucceeds(getMetadata(ref(storageFor(null), 'vehicles/car-1/photo.jpg')));
  assert.equal(metadata.contentType, 'image/jpeg');
});

test('authorized verified admins can upload valid images and delete them', async () => {
  const storage = storageFor(adminEmails[0]);
  const image = ref(storage, 'vehicles/car-2/photo.png');
  await assertSucceeds(uploadBytes(image, testImage, { contentType: 'image/png' }));
  await assertSucceeds(deleteObject(image));
});

test('unauthorized accounts cannot upload or delete vehicle images', async () => {
  await uploadBytes(ref(storageFor(adminEmails[0]), 'vehicles/car-3/existing.jpg'), testImage, {
    contentType: 'image/jpeg',
  });
  const unauthorized = storageFor('not-an-admin@example.com');
  await assertFails(uploadBytes(ref(unauthorized, 'vehicles/car-3/new.jpg'), testImage, {
    contentType: 'image/jpeg',
  }));
  await assertFails(deleteObject(ref(unauthorized, 'vehicles/car-3/existing.jpg')));
});

test('vehicle image uploads larger than 10 MB are rejected', { timeout: 30_000 }, async () => {
  const oversizedImage = new Uint8Array(10 * 1024 * 1024 + 1);
  await assertFails(uploadBytes(ref(storageFor(adminEmails[0]), 'vehicles/car-4/large.jpg'), oversizedImage, {
    contentType: 'image/jpeg',
  }));
});

test('unsupported vehicle image content types are rejected', async () => {
  await assertFails(uploadBytes(ref(storageFor(adminEmails[0]), 'vehicles/car-5/file.pdf'), testImage, {
    contentType: 'application/pdf',
  }));
});
