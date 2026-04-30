document.addEventListener('DOMContentLoaded', () => {
    const donorTableBody = document.getElementById('donorTableBody');
    const donorForm = document.getElementById('donorForm');
    const donorModal = document.getElementById('donorModal');
    const addBtn = document.getElementById('addBtn');
    const closeBtn = document.querySelector('.close-btn');
    const totalDonorsEl = document.getElementById('totalDonors');
    const activeGroupsEl = document.getElementById('activeGroups');

    let isEditing = false;

    async function fetchDonors() {
        try {
            const res = await fetch('/api/donors');
            const donors = await res.json();
            renderTable(donors);
            updateStats(donors);
        } catch (err) {
            alert('Error fetching donors');
        }
    }

    function updateStats(donors) {
        totalDonorsEl.textContent = donors.length;
        const groups = new Set(donors.map(d => d.bloodGroup));
        activeGroupsEl.textContent = groups.size;
    }

    function renderTable(donors) {
        donorTableBody.innerHTML = donors.map(donor => `
            <tr>
                <td>${donor.name}</td>
                <td><span class="blood-badge">${donor.bloodGroup}</span></td>
                <td>${donor.gender}</td>
                <td>${donor.contact}</td>
                <td>${donor.address}</td>
                <td>${donor.lastDonationDate ? new Date(donor.lastDonationDate).toLocaleDateString() : 'N/A'}</td>
                <td class="actions">
                    <button class="btn-edit" onclick="editDonor('${donor._id}')"><i class="fa-solid fa-pen-to-square"></i></button>
                    <button class="btn-delete" onclick="deleteDonor('${donor._id}')"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
        `).join('');
    }

    window.editDonor = async (id) => {
        const res = await fetch(`/api/donors/${id}`);
        const donor = await res.json();
        
        document.getElementById('donorId').value = donor._id;
        document.getElementById('name').value = donor.name;
        document.getElementById('bloodGroup').value = donor.bloodGroup;
        document.getElementById('gender').value = donor.gender;
        document.getElementById('contact').value = donor.contact;
        document.getElementById('address').value = donor.address;
        document.getElementById('lastDonationDate').value = donor.lastDonationDate ? donor.lastDonationDate.split('T')[0] : '';
        
        document.getElementById('modalTitle').textContent = 'Edit Donor';
        isEditing = true;
        donorModal.style.display = 'flex';
    };

    window.deleteDonor = async (id) => {
        if (confirm('Are you sure you want to delete this donor?')) {
            try {
                await fetch(`/api/donors/${id}`, { method: 'DELETE' });
                fetchDonors();
            } catch (err) {
                alert('Error deleting donor');
            }
        }
    };

    donorForm.onsubmit = async (e) => {
        e.preventDefault();
        const id = document.getElementById('donorId').value;
        const data = {
            name: document.getElementById('name').value,
            bloodGroup: document.getElementById('bloodGroup').value,
            gender: document.getElementById('gender').value,
            contact: document.getElementById('contact').value,
            address: document.getElementById('address').value,
            lastDonationDate: document.getElementById('lastDonationDate').value
        };

        const method = isEditing ? 'PUT' : 'POST';
        const url = isEditing ? `/api/donors/${id}` : '/api/donors';

        try {
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (res.ok) {
                donorModal.style.display = 'none';
                donorForm.reset();
                fetchDonors();
            } else {
                alert('Error saving donor');
            }
        } catch (err) {
            alert('Network error');
        }
    };

    addBtn.onclick = () => {
        donorForm.reset();
        document.getElementById('donorId').value = '';
        document.getElementById('modalTitle').textContent = 'Add New Donor';
        isEditing = false;
        donorModal.style.display = 'flex';
    };

    closeBtn.onclick = () => donorModal.style.display = 'none';
    window.onclick = (e) => { if (e.target === donorModal) donorModal.style.display = 'none'; };

    fetchDonors();
});