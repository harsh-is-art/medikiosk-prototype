async function runTests() {
  console.log('--- 1. Testing Unauthenticated Access to /api/patients ---');
  const res1 = await fetch('http://localhost:5000/api/patients');
  console.log('Unauthenticated status:', res1.status, '(Expected 401)');
  const data1 = await res1.json();
  console.log('Unauthenticated message:', data1.error);

  console.log('\n--- 2. Testing Patient Login & Attempt to Access /api/patients ---');
  const loginPatRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'patient', abhaId: '14-5521-9874-3210', name: 'Ramesh Kumar' })
  });
  const patData = await loginPatRes.json();
  console.log('Patient Login Success:', patData.success, 'Role:', patData.user.role);

  const res2 = await fetch('http://localhost:5000/api/patients', {
    headers: { 'Authorization': `Bearer ${patData.token}` }
  });
  console.log('Patient Access status:', res2.status, '(Expected 403 Forbidden)');
  const data2 = await res2.json();
  console.log('Patient Access message:', data2.error);

  console.log('\n--- 3. Testing Doctor Login & Access to /api/patients ---');
  const loginDocRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'doctor1', password: 'password123' })
  });
  const docData = await loginDocRes.json();
  console.log('Doctor Login Success:', docData.success, 'Role:', docData.user.role, 'Name:', docData.user.name);

  const res3 = await fetch('http://localhost:5000/api/patients', {
    headers: { 'Authorization': `Bearer ${docData.token}` }
  });
  console.log('Doctor Access status:', res3.status, '(Expected 200 OK)');
  const data3 = await res3.json();
  console.log('Doctor Access patient count:', data3.count);

  console.log('\n--- 4. Testing Patient Intake Session Creation (Allowed for Patients) ---');
  const intakeRes = await fetch('http://localhost:5000/api/intake', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${patData.token}`
    },
    body: JSON.stringify({
      patient: patData.user,
      intakeData: {
        chiefComplaint: 'Mild headache and sore throat',
        hpi: { duration: '1 day', severity: 3, associatedSymptoms: [] }
      }
    })
  });
  console.log('Intake submission status:', intakeRes.status, '(Expected 201 Created)');
  const intakeData = await intakeRes.json();
  console.log('Intake session token:', intakeData.data?.token);

  console.log('\n--- 5. Testing Patient Attempt to Patch / Complete Consultation (Forbidden) ---');
  const patchPatRes = await fetch(`http://localhost:5000/api/patients/${intakeData.data?.id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${patData.token}`
    },
    body: JSON.stringify({ status: 'completed' })
  });
  console.log('Patient Patch status:', patchPatRes.status, '(Expected 403 Forbidden)');
  const patchPatData = await patchPatRes.json();
  console.log('Patient Patch message:', patchPatData.error);

  console.log('\n--- 6. Testing Doctor Patch / Complete Consultation (Allowed) ---');
  const patchDocRes = await fetch(`http://localhost:5000/api/patients/${intakeData.data?.id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${docData.token}`
    },
    body: JSON.stringify({ status: 'completed', doctorNotes: 'Advised rest and paracetamol.' })
  });
  console.log('Doctor Patch status:', patchDocRes.status, '(Expected 200 OK)');
  const patchDocData = await patchDocRes.json();
  console.log('Doctor Patch updated status:', patchDocData.data?.status);
}

runTests().catch(console.error);
