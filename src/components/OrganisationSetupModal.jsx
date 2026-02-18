import { useEffect, useMemo, useRef, useState } from 'react'

import '../styles/OrganisationSetupModal.css'



export default function OrganisationSetupModal({ organisation, onClose, onSave, embedded = false }) {

    const [activeTab, setActiveTab] = useState('details')

    const [blacklistedDomains, setBlacklistedDomains] = useState(organisation?.blacklistedDomains || [])

    const [domainInput, setDomainInput] = useState('')

    const [editingDomainIndex, setEditingDomainIndex] = useState(null)

    const [isSaving, setIsSaving] = useState(false)

    const [isSavingParticipant, setIsSavingParticipant] = useState(false)

    const hasExistingOrganisation = !!(organisation?.organisationName || organisation?.name)

    const [sectionEditing, setSectionEditing] = useState({
        orgInfo: !hasExistingOrganisation,
        backupAdmin: !hasExistingOrganisation,
        credits: !hasExistingOrganisation,
        logo: !hasExistingOrganisation,
    })

    const [sectionSnapshots, setSectionSnapshots] = useState({
        orgInfo: null,
        backupAdmin: null,
        credits: null,
        logo: null,
    })

    const [orgDetails, setOrgDetails] = useState({

        name: organisation?.organisationName || '',

        website: organisation?.website || '',

        logo: organisation?.organisationLogo || null,

        logoPreview: organisation?.logoPreview || null,

        type: organisation?.type || '1',

        plan: organisation?.plan || 'Trial',

        backupAdminEmail: organisation?.backupAdminEmail || '',

        backupAdminName: organisation?.backupAdminName || '',

        backupAdminDesignation: organisation?.backupAdminDesignation || '',

        creditsConsumed: organisation?.creditsConsumed || 0,

        creditsAvailable: organisation?.creditsAvailable || 0,

        template: organisation?.template || 'Professional'

    })

    const startSectionEdit = (key) => {
        if (key === 'orgInfo') {
            setSectionSnapshots(prev => ({
                ...prev,
                orgInfo: {
                    name: orgDetails.name,
                    website: orgDetails.website,
                    type: orgDetails.type,
                    plan: orgDetails.plan,
                },
            }))
        }

        if (key === 'backupAdmin') {
            setSectionSnapshots(prev => ({
                ...prev,
                backupAdmin: {
                    backupAdminName: orgDetails.backupAdminName,
                    backupAdminEmail: orgDetails.backupAdminEmail,
                    backupAdminDesignation: orgDetails.backupAdminDesignation,
                },
            }))
        }

        if (key === 'credits') {
            setSectionSnapshots(prev => ({
                ...prev,
                credits: {
                    creditsConsumed: orgDetails.creditsConsumed,
                    creditsAvailable: orgDetails.creditsAvailable,
                },
            }))
        }

        if (key === 'logo') {
            setSectionSnapshots(prev => ({
                ...prev,
                logo: {
                    logo: orgDetails.logo,
                    logoPreview: orgDetails.logoPreview,
                },
            }))
        }

        setSectionEditing(prev => ({ ...prev, [key]: true }))
    }

    const cancelSectionEdit = (key) => {
        const snap = sectionSnapshots?.[key]
        if (snap && typeof snap === 'object') {
            setOrgDetails(prev => ({ ...prev, ...snap }))
        }
        setSectionEditing(prev => ({ ...prev, [key]: false }))
    }

    const saveSectionEdit = (key) => {
        setSectionEditing(prev => ({ ...prev, [key]: false }))
    }

    const [participants, setParticipants] = useState(organisation?.participants || [])

    const [isParticipantsLoading, setIsParticipantsLoading] = useState(false)

    const [participantsLoadError, setParticipantsLoadError] = useState(null)

    const [participantsReloadNonce, setParticipantsReloadNonce] = useState(0)

    const hasLoadedParticipantsRef = useRef(false)

    const [isDeletingParticipant, setIsDeletingParticipant] = useState(false)

    const [deletingParticipantId, setDeletingParticipantId] = useState(null)

    const baseUrl = useMemo(() => (import.meta?.env?.VITE_PLATFORM_BACKEND_URL || 'http://platform-poc.zdotapps.in').replace(/\/$/, ''), [])

    const isDev = useMemo(
        () => Boolean(import.meta?.env?.DEV)
            || (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')),
        []
    )

    const apiRoot = useMemo(() => (isDev ? '/api' : `${baseUrl}/api`), [baseUrl, isDev])

    const fetchAllParticipants = async (signal) => {
        const url = `${apiRoot}/quiz_standardization/participate/all/`
        const res = await fetch(url, {
            method: 'GET',
            headers: { Accept: 'application/json' },
            signal,
        })

        const isJson = (res.headers.get('content-type') || '').includes('application/json')
        const payload = isJson ? await res.json().catch(() => null) : null

        if (!res.ok) {
            const message = payload?.message || payload?.detail || `Request failed with status ${res.status}`
            throw new Error(message)
        }

        const raw = Array.isArray(payload?.data) ? payload.data : (Array.isArray(payload) ? payload : [])
        return raw.map((p) => ({
            id_participant: p?.id_participant,
            name: p?.name || '',
            email: p?.email || '',
            phone: p?.phone || '',
            organisation: p?.organization || p?.organisation || '',
            department: p?.department || '',
            designation: p?.designation || '',
            location: p?.location || '',
            expertiseSubjects: typeof p?.expertise_subjects === 'string'
                ? p.expertise_subjects.split(',').map(s => s.trim()).filter(Boolean)
                : (Array.isArray(p?.expertiseSubjects) ? p.expertiseSubjects : []),
            status: (p?.is_active === 0 || p?.is_active === '0')
                ? 'Inactive'
                : ((p?.is_active === 1 || p?.is_active === '1') ? 'Active' : (p?.status || 'Active')),
        }))
    }

    const retryLoadParticipants = () => {
        hasLoadedParticipantsRef.current = false
        setParticipantsLoadError(null)
        setParticipantsReloadNonce(n => n + 1)
    }

    useEffect(() => {
        if (activeTab !== 'participants') return
        if (hasLoadedParticipantsRef.current) return

        const controller = new AbortController()

        ;(async () => {
            setIsParticipantsLoading(true)
            setParticipantsLoadError(null)
            try {
                const list = await fetchAllParticipants(controller.signal)
                setParticipants(list)
                hasLoadedParticipantsRef.current = true
            } catch (err) {
                if (err?.name === 'AbortError') return
                setParticipantsLoadError(err?.message || 'Failed to load participants')
            } finally {
                setIsParticipantsLoading(false)
            }
        })()

        return () => controller.abort()
    }, [activeTab, apiRoot, participantsReloadNonce])

    const [newParticipant, setNewParticipant] = useState({

        name: '',

        email: '',

        phone: '',

        organisation: '',

        department: '',

        designation: '',

        expertiseSubjects: [],

        location: '',

        status: 'Active'

    })

    const [searchTerm, setSearchTerm] = useState('')

    const [showApproval, setShowApproval] = useState(false)

    const [pendingParticipant, setPendingParticipant] = useState(null)

    const [isEditingParticipant, setIsEditingParticipant] = useState(false)

    const [editingParticipantIndex, setEditingParticipantIndex] = useState(null)

    const deleteParticipant = async (id_participant) => {

        if (!id_participant) throw new Error('Missing participant id')

        const url = `${apiRoot}/quiz_standardization/participate/delete/${id_participant}/`

        const doRequest = async (method) => {

            const response = await fetch(url, {

                method,

                headers: { Accept: 'application/json' },

            })

            const contentType = response.headers.get('content-type') || ''

            if (!response.ok) {

                if (contentType.includes('application/json')) {

                    const data = await response.json().catch(() => null)

                    throw new Error(data?.message || data?.detail || `Request failed with status ${response.status}`)

                }

                const text = await response.text().catch(() => '')

                throw new Error(text || `Request failed with status ${response.status}`)

            }

            if (contentType.includes('application/json')) {

                const data = await response.json().catch(() => null)

                return data?.data || data

            }

        }

        try {

            return await doRequest('DELETE')

        } catch (err) {

            if (err?.message?.includes('405')) {

                return await doRequest('POST')

            }

            throw err

        }

    }

    const removeParticipant = async (index) => {

        const participant = participants?.[index]

        const id = participant?.id_participant

        if (!id) {

            setParticipants(prev => prev.filter((_, i) => i !== index))

            return

        }

        if (isDeletingParticipant) return

        setIsDeletingParticipant(true)

        setDeletingParticipantId(id)

        try {

            await deleteParticipant(id)

            setParticipants(prev => prev.filter((p) => p?.id_participant !== id))

            if (isEditingParticipant && editingParticipantIndex === index) {

                setIsEditingParticipant(false)

                setEditingParticipantIndex(null)

                setNewParticipant({

                    name: '', email: '', phone: '', organisation: '', department: '', designation: '',

                    expertiseSubjects: [], location: '', status: 'Active'

                })

            }

        } catch (err) {

            alert(err?.message || 'Failed to delete participant')

        } finally {

            setIsDeletingParticipant(false)

            setDeletingParticipantId(null)

        }

    }

    const handleOrgDetailsChange = (e) => {

        const { name, value } = e.target

        setOrgDetails(prev => ({ ...prev, [name]: value }))

    }

    const handleLogoUpload = (e) => {

        const file = e.target.files[0]

        if (file) {

            const reader = new FileReader()

            reader.onload = (event) => {

                setOrgDetails(prev => ({

                    ...prev,

                    logo: file,

                    logoPreview: event.target.result

                }))

            }

            reader.readAsDataURL(file)

        }

    }

    const handleParticipantChange = (e) => {

        const { name, value } = e.target

        setNewParticipant(prev => ({ ...prev, [name]: value }))

    }

    const handleExpertiseChange = (e) => {

        const value = e.target.value

        setNewParticipant(prev => ({

            ...prev,

            expertiseSubjects: typeof value === 'string' ? value.split(',').map(s => s.trim()) : value

        }))

    }

    const addDomain = () => {

        if (domainInput && !blacklistedDomains.includes(domainInput)) {

            if (editingDomainIndex !== null) {

                const updated = [...blacklistedDomains]

                updated[editingDomainIndex] = domainInput

                setBlacklistedDomains(updated)

                setEditingDomainIndex(null)

            } else {

                setBlacklistedDomains(prev => [...prev, domainInput])

            }

            setDomainInput('')

        }

    }

    const deleteDomain = (index) => {

        setBlacklistedDomains(prev => prev.filter((_, i) => i !== index))

    }

    const editDomain = (index) => {

        setDomainInput(blacklistedDomains[index])

        setEditingDomainIndex(index)

    }

    const checkDomainAndAdd = (participant, isBulk = false) => {

        const emailDomain = participant.email.split('@')[1]

        if (blacklistedDomains.includes(emailDomain)) {

            if (isBulk) return { ...participant, needsApproval: true }

            setPendingParticipant(participant)

            setShowApproval(true)

            return false

        }

        return true

    }

    const handleCSVUpload = (e) => {

        const file = e.target.files[0]

        if (file) {

            const reader = new FileReader()

            reader.onload = (event) => {

                const lines = event.target.result.split('\n').filter(line => line.trim())

                const headers = lines[0].split(',').map(h => h.trim().toLowerCase())



                const uploadedParticipants = lines.slice(1).map(line => {

                    const parts = line.split(',').map(v => v.trim())

                    let participant = {

                        name: parts[0] || '',

                        email: parts[1] || '',

                        phone: parts[2] || '',

                        organisation: parts[3] || '',

                        department: parts[4] || '',

                        location: parts[5] || '',

                        designation: parts[6] || '',

                        expertiseSubjects: parts[7] ? parts[7].split(';').map(s => s.trim()) : [],

                        status: parts[8] || 'Active'

                    }



                    const check = checkDomainAndAdd(participant, true)

                    return check.needsApproval ? check : participant

                })



                setParticipants(prev => {

                    const updated = [...prev]

                    uploadedParticipants.forEach(newP => {

                        const existingIndex = updated.findIndex(p => p.email === newP.email)

                        if (existingIndex > -1) {

                            updated[existingIndex] = newP

                        } else {

                            updated.push(newP)

                        }

                    })

                    return updated

                })

            }

            reader.readAsText(file)

        }

    }

    const updateParticipant = async (participant) => {

        const id = participant?.id_participant

        if (!id) {

            throw new Error('Missing participant id')

        }

        const fullName = (participant?.name || '').trim()

        const parts = fullName.split(/\s+/).filter(Boolean)

        const fname = parts[0] || ''

        const lname = parts.slice(1).join(' ') || ''

        const modifiedByRaw = (() => {

            try {

                return localStorage.getItem('modified_by')

                    || localStorage.getItem('user_id')

                    || localStorage.getItem('id_user')

                    || ''

            } catch {

                return ''

            }

        })()

        const modified_by = Number(modifiedByRaw)

        const payload = {

            fname,

            lname,

            phone: participant?.phone || '',

            expertise_sub: Array.isArray(participant?.expertiseSubjects)

                ? participant.expertiseSubjects.join(',')

                : (participant?.expertiseSubjects || ''),

            designation: participant?.designation || '',

            location: participant?.location || '',

            department: participant?.department || '',

            is_active: (participant?.status || 'Active') === 'Active' ? 1 : 0,

            ...(Number.isFinite(modified_by) && modified_by ? { modified_by } : {}),

        }

        const url = `${apiRoot}/quiz_standardization/participate/update/${id}/`

        const doRequest = async (method) => {

            const response = await fetch(url, {

                method,

                headers: {

                    'Content-Type': 'application/json',

                    Accept: 'application/json',

                },

                body: JSON.stringify(payload),

            })

            const contentType = response.headers.get('content-type') || ''

            if (!response.ok) {

                if (contentType.includes('application/json')) {

                    const data = await response.json().catch(() => null)

                    const errors = data?.errors

                    if (errors && typeof errors === 'object') {

                        const firstKey = Object.keys(errors)[0]

                        const firstVal = firstKey ? errors[firstKey] : null

                        const firstMsg = Array.isArray(firstVal) ? firstVal[0] : firstVal

                        throw new Error(firstMsg || `Request failed with status ${response.status}`)

                    }

                    throw new Error(data?.message || data?.detail || `Request failed with status ${response.status}`)

                }

                const text = await response.text().catch(() => '')

                throw new Error(text || `Request failed with status ${response.status}`)

            }

            if (contentType.includes('application/json')) {

                const data = await response.json().catch(() => null)

                return data?.data || data

            }

        }

        try {

            return await doRequest('PUT')

        } catch (err) {

            if (err?.message?.includes('405')) {

                return await doRequest('POST')

            }

            throw err

        }

    }

    const createParticipant = async (participant) => {

        const fullName = (participant?.name || '').trim()

        const parts = fullName.split(/\s+/).filter(Boolean)

        const fname = parts[0] || ''

        const lname = parts.slice(1).join(' ') || ''

        const payload = {

            organization_name: orgDetails?.name || participant?.organisation || '',

            fname,

            lname,

            email: participant?.email || '',

            phone: participant?.phone || '',

            status: participant?.status || 'Active',

            department: participant?.department || '',

            designation: participant?.designation || '',

            location: participant?.location || '',

            expertise_sub: Array.isArray(participant?.expertiseSubjects)

                ? participant.expertiseSubjects.join(',')

                : (participant?.expertiseSubjects || '')

        }

        const response = await fetch(`${apiRoot}/quiz_standardization/participate/create/`, {

            method: 'POST',

            headers: {

                'Content-Type': 'application/json'

            },

            body: JSON.stringify(payload)

        })

        const contentType = response.headers.get('content-type') || ''

        if (!response.ok) {

            if (contentType.includes('application/json')) {

                const data = await response.json().catch(() => null)

                const errors = data?.errors

                if (errors && typeof errors === 'object') {

                    const firstKey = Object.keys(errors)[0]

                    const firstVal = firstKey ? errors[firstKey] : null

                    const firstMsg = Array.isArray(firstVal) ? firstVal[0] : firstVal

                    throw new Error(firstMsg || `Request failed with status ${response.status}`)

                }

                throw new Error(data?.message || data?.detail || `Request failed with status ${response.status}`)

            }

            const text = await response.text().catch(() => '')

            throw new Error(text || `Request failed with status ${response.status}`)

        }

        if (contentType.includes('application/json')) {

            const data = await response.json().catch(() => null)

            return data?.data || data

        }

    }

    const addParticipant = async () => {

        if (!newParticipant.name || !newParticipant.email) {

            alert('Please enter both name and email')

            return

        }

        const participantWithDefaultStatus = {

            ...newParticipant,

            status: newParticipant.status || 'Active'

        }

        if (isSavingParticipant) return

        setIsSavingParticipant(true)

        if (isEditingParticipant) {

            try {

                const updatedServer = participantWithDefaultStatus?.id_participant

                    ? await updateParticipant(participantWithDefaultStatus)

                    : await createParticipant(participantWithDefaultStatus)

                const updated = [...participants]

                updated[editingParticipantIndex] = { ...participantWithDefaultStatus, ...(updatedServer && typeof updatedServer === 'object' ? updatedServer : {}) }

                setParticipants(updated)

                setIsEditingParticipant(false)

                setEditingParticipantIndex(null)

                setNewParticipant({

                    name: '', email: '', phone: '', organisation: '', department: '', designation: '',

                    expertiseSubjects: [], location: '', status: 'Active'

                })

                return

            } catch (err) {

                alert(err?.message || 'Failed to save participant')

                return

            } finally {

                setIsSavingParticipant(false)

            }

        }

        const shouldAdd = checkDomainAndAdd(newParticipant)

        if (shouldAdd) {

            try {

                const created = await createParticipant(participantWithDefaultStatus)

                const merged = { ...participantWithDefaultStatus, ...(created && typeof created === 'object' ? created : {}) }

                setParticipants(prev => [...prev, merged])

                setNewParticipant({

                    name: '',

                    email: '',

                    phone: '',

                    organisation: '',

                    department: '',

                    designation: '',

                    expertiseSubjects: [],

                    location: '',

                    status: 'Active'

                })

            } catch (err) {

                alert(err?.message || 'Failed to create participant')

            } finally {

                setIsSavingParticipant(false)

            }

        } else {

            setIsSavingParticipant(false)

        }

    }

    const approveParticipant = async () => {

        if (!pendingParticipant) return

        if (isSavingParticipant) return

        setIsSavingParticipant(true)

        const participantWithDefaultStatus = {

            ...pendingParticipant,

            status: pendingParticipant.status || 'Active'

        }

        try {

            const created = await createParticipant(participantWithDefaultStatus)

            const merged = { ...participantWithDefaultStatus, ...(created && typeof created === 'object' ? created : {}) }

            setParticipants(prev => [...prev, merged])

            setShowApproval(false)

            setPendingParticipant(null)

            setNewParticipant({

                name: '', email: '', phone: '', organisation: '', department: '', designation: '',

                expertiseSubjects: [], location: '', status: 'Active'

            })

        } catch (err) {

            alert(err?.message || 'Failed to create participant')

        } finally {

            setIsSavingParticipant(false)

        }

    }

    const downloadSampleCSV = () => {

        const csvContent = "data:text/csv;charset=utf-8,Name,Email,Phone,Organisation,Department,Location,Designation,ExpertiseSubjects,Status\nJohn Doe,user@example.com,1234567890,ZdotApps,Engineering,Hyderabad,Developer,React;NodeJS,Active";

        const encodedUri = encodeURI(csvContent);

        const link = document.createElement("a");

        link.setAttribute("href", encodedUri);

        link.setAttribute("download", "participant_template.csv");

        document.body.appendChild(link);

        link.click();

        document.body.removeChild(link);

    }

    const filteredParticipants = participants.filter(p =>

        p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||

        p.email.toLowerCase().includes(searchTerm.toLowerCase()) ||

        p.organisation?.toLowerCase().includes(searchTerm.toLowerCase()) ||

        p.department?.toLowerCase().includes(searchTerm.toLowerCase())

    )

    const handleEditParticipant = (index) => {

        setNewParticipant(participants[index])

        setIsEditingParticipant(true)

        setEditingParticipantIndex(index)

        setActiveTab('participants')

    }

    const handleSave = async () => {

        if (!orgDetails.name) {

            alert('Please enter Organization  Name')

            return

        }

        if (!orgDetails.type) {

            alert('Please select Type of Organization')

            return

        }

        if (!orgDetails.website) {

            alert('Please enter Organization  Website')

            return

        }

        if (!orgDetails.backupAdminName || !orgDetails.backupAdminEmail || !orgDetails.backupAdminDesignation) {

            alert('Please enter Admin Name, Email and Designation')

            return

        }
        if (!(orgDetails.logo instanceof File)) {

            alert('Please upload Logo')

            return

        }


        if (isSaving) return

        setIsSaving(true)



        let createdOrg = null



        try {

            const formData = new FormData()

            formData.append('org_name', orgDetails.name)

            formData.append('id_orgtype', String(orgDetails.type))

            formData.append('website_url', orgDetails.website)

            formData.append('admin_name', orgDetails.backupAdminName)

            formData.append('admin_email', orgDetails.backupAdminEmail)

            formData.append('admin_designation', orgDetails.backupAdminDesignation)

            formData.append('logo', orgDetails.logo)



            const response = await fetch('http://platform-poc.zdotapps.in/api/quiz_standardization/organization/create/', {

                method: 'POST',

                body: formData

            })



            const contentType = response.headers.get('content-type') || ''



            if (!response.ok) {

                if (contentType.includes('application/json')) {

                    const data = await response.json().catch(() => null)

                    const errors = data?.errors

                    if (errors && typeof errors === 'object') {

                        const firstKey = Object.keys(errors)[0]

                        const firstVal = firstKey ? errors[firstKey] : null

                        const firstMsg = Array.isArray(firstVal) ? firstVal[0] : firstVal

                        throw new Error(firstMsg || `Request failed with status ${response.status}`)

                    }



                    throw new Error(data?.message || data?.detail || `Request failed with status ${response.status}`)

                }



                const text = await response.text().catch(() => '')

                throw new Error(text || `Request failed with status ${response.status}`)

            }



            if (contentType.includes('application/json')) {

                const data = await response.json().catch(() => null)

                createdOrg = data?.data || data

            }

        } catch (err) {

            alert(err?.message || 'Failed to create organization')

            return

        } finally {

            setIsSaving(false)

        }



        const mappedForUI = {

            organisationName: createdOrg?.org_name ?? createdOrg?.organisationName ?? orgDetails.name,

            website: createdOrg?.website_url ?? createdOrg?.website ?? orgDetails.website,

            organisationLogo: createdOrg?.logo ?? orgDetails.logo,

            logoPreview: createdOrg?.logo ?? orgDetails.logoPreview,

            type: createdOrg?.id_orgtype ?? createdOrg?.type ?? orgDetails.type,

            plan: orgDetails.plan,

            backupAdminEmail: createdOrg?.admin_email ?? orgDetails.backupAdminEmail,

            backupAdminName: createdOrg?.admin_name ?? orgDetails.backupAdminName,

            backupAdminDesignation: createdOrg?.admin_designation ?? orgDetails.backupAdminDesignation,

            creditsConsumed: orgDetails.creditsConsumed,

            creditsAvailable: orgDetails.creditsAvailable,

            template: orgDetails.template,

            participants: participants,

            blacklistedDomains: blacklistedDomains

        }



        onSave(mappedForUI)



        setActiveTab('details')

        setBlacklistedDomains([])

        setDomainInput('')

        setEditingDomainIndex(null)

        setParticipants([])

        setSearchTerm('')

        setShowApproval(false)

        setPendingParticipant(null)

        setIsEditingParticipant(false)

        setEditingParticipantIndex(null)

        setNewParticipant({

            name: '',

            email: '',

            phone: '',

            organisation: '',

            department: '',

            designation: '',

            expertiseSubjects: [],

            location: '',

            status: 'Active'

        })

        setOrgDetails({

            name: '',

            website: '',

            logo: null,

            logoPreview: null,

            type: '1',

            plan: 'Trial',

            backupAdminEmail: '',

            backupAdminName: '',

            backupAdminDesignation: '',

            creditsConsumed: 0,

            creditsAvailable: 0,

            template: 'Professional'

        })



        if (!embedded) {

            onClose()

        }

    }

    return (

        <div className={embedded ? 'org-modal-embedded' : 'org-modal-overlay'}>

            <div className={embedded ? 'org-modal-content-embedded' : 'org-modal-content'}>

                {/* Modal Header */}

                <div className="modal-header">

                    <div className="header-content">

                        <div className="header-icon">

                            <i className="fas fa-building"></i>

                        </div>

                        <div className="header-text">

                            <h2>Organisation Setup</h2>

                            <p>Configure your teams and branding</p>

                        </div>

                    </div>

                    {!embedded && (

                        <button className="close-btn" onClick={onClose}>

                            <i className="fas fa-times"></i>

                        </button>

                    )}

                </div>



                {/* Tabs - Responsive Design */}

                <div className="modal-tabs">

                    <button

                        className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}

                        onClick={() => setActiveTab('details')}

                    >

                        <i className="fas fa-info-circle"></i>

                        <span>Organisation Details</span>

                    </button>

                    <button

                        className={`tab-btn ${activeTab === 'participants' ? 'active' : ''}`}

                        onClick={() => setActiveTab('participants')}

                    >

                        <i className="fas fa-users"></i>

                        <span>Participants</span>

                        {participants.length > 0 && (

                            <span className="tab-badge">{participants.length}</span>

                        )}

                    </button>

                </div>



                {/* Modal Body */}

                <div className="modal-body">

                    {activeTab === 'details' && (

                        <div className="details-section">

                            <div className="section-card">

                                <div className="section-card-header">
                                    <h3>Organization  Information</h3>
                                    <div className="section-card-actions">
                                        {!sectionEditing.orgInfo ? (
                                            <button type="button" className="edit-section-btn" onClick={() => startSectionEdit('orgInfo')}>
                                                <i className="fas fa-pen"></i> Edit
                                            </button>
                                        ) : (
                                            <>
                                                <button type="button" className="save-section-btn" onClick={() => saveSectionEdit('orgInfo')}>
                                                    <i className="fas fa-check"></i> Save
                                                </button>
                                                <button type="button" className="cancel-section-btn" onClick={() => cancelSectionEdit('orgInfo')}>
                                                    <i className="fas fa-times"></i> Cancel
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div className="form-grid">

                                    <div className="form-group full-width">

                                        <label>Organization  Name <span className="required">*</span></label>

                                        <input

                                            type="text"

                                            name="name"

                                            value={orgDetails.name}

                                            onChange={handleOrgDetailsChange}

                                            placeholder="e.g., Tech Division"

                                            disabled={!sectionEditing.orgInfo}

                                        />

                                    </div>

                                    <div className="form-group full-width">

                                        <label>Organization  Website</label>

                                        <input

                                            type="url"

                                            name="website"

                                            value={orgDetails.website}

                                            onChange={handleOrgDetailsChange}

                                            placeholder="https://example.com"

                                            disabled={!sectionEditing.orgInfo}

                                        />

                                    </div>

                                    <div className="form-group">

                                        <label>Type of Organization  </label>

                                        <select

                                            name="type"

                                            value={orgDetails.type}

                                            onChange={handleOrgDetailsChange}

                                            disabled={!sectionEditing.orgInfo}

                                        >

                                            <option value="1">Enterprise</option>

                                            <option value="2">Not-For-Profit</option>

                                            <option value="3">Educational Institute</option>

                                            <option value="4">Individual</option>

                                            <option value="5">Family</option>

                                            <option value="6">Game Organisor</option>

                                        </select>

                                    </div>

                                    <div className="form-group">

                                        <label>Subscription Plan</label>

                                        <select

                                            name="plan"

                                            value={orgDetails.plan}

                                            onChange={handleOrgDetailsChange}

                                            disabled={!sectionEditing.orgInfo}

                                        >

                                            <option value="Trial">Trial</option>

                                            <option value="Lite">Lite</option>

                                            <option value="Business">Business</option>

                                            <option value="Enterprise">Enterprise</option>

                                        </select>

                                    </div>

                                </div>

                            </div>

                            <div className="section-card">

                                <div className="section-card-header">
                                    <h3>Backup Organization  Admin</h3>
                                    <div className="section-card-actions">
                                        {!sectionEditing.backupAdmin ? (
                                            <button type="button" className="edit-section-btn" onClick={() => startSectionEdit('backupAdmin')}>
                                                <i className="fas fa-pen"></i> Edit
                                            </button>
                                        ) : (
                                            <>
                                                <button type="button" className="save-section-btn" onClick={() => saveSectionEdit('backupAdmin')}>
                                                    <i className="fas fa-check"></i> Save
                                                </button>
                                                <button type="button" className="cancel-section-btn" onClick={() => cancelSectionEdit('backupAdmin')}>
                                                    <i className="fas fa-times"></i> Cancel
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div className="form-grid">

                                    <div className="form-group">

                                        <label>Name</label>

                                        <input

                                            type="text"

                                            name="backupAdminName"

                                            value={orgDetails.backupAdminName}

                                            onChange={handleOrgDetailsChange}

                                            placeholder="Admin Name"

                                            disabled={!sectionEditing.backupAdmin}

                                        />

                                    </div>

                                    <div className="form-group">

                                        <label>Email</label>

                                        <input

                                            type="email"

                                            name="backupAdminEmail"

                                            value={orgDetails.backupAdminEmail}

                                            onChange={handleOrgDetailsChange}

                                            placeholder="admin@example.com"

                                            disabled={!sectionEditing.backupAdmin}

                                        />

                                    </div>

                                    <div className="form-group full-width">

                                        <label>Designation</label>

                                        <input

                                            type="text"

                                            name="backupAdminDesignation"

                                            value={orgDetails.backupAdminDesignation}

                                            onChange={handleOrgDetailsChange}

                                            placeholder="Designation"

                                            disabled={!sectionEditing.backupAdmin}

                                        />

                                    </div>

                                </div>

                            </div>

                            <div className="section-card">

                                <div className="section-card-header">
                                    <h3>Credit Points</h3>
                                    <div className="section-card-actions">
                                        {!sectionEditing.credits ? (
                                            <button type="button" className="edit-section-btn" onClick={() => startSectionEdit('credits')}>
                                                <i className="fas fa-pen"></i> Edit
                                            </button>
                                        ) : (
                                            <>
                                                <button type="button" className="save-section-btn" onClick={() => saveSectionEdit('credits')}>
                                                    <i className="fas fa-check"></i> Save
                                                </button>
                                                <button type="button" className="cancel-section-btn" onClick={() => cancelSectionEdit('credits')}>
                                                    <i className="fas fa-times"></i> Cancel
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div className="form-grid">

                                    <div className="form-group">

                                        <label>Consumed Credits</label>

                                        <input

                                            type="number"

                                            name="creditsConsumed"

                                            value={orgDetails.creditsConsumed}

                                            onChange={handleOrgDetailsChange}

                                            placeholder="0"

                                            disabled={!sectionEditing.credits}

                                        />

                                    </div>

                                    <div className="form-group">

                                        <label>Available Credits</label>

                                        <input

                                            type="number"

                                            name="creditsAvailable"

                                            value={orgDetails.creditsAvailable}

                                            onChange={handleOrgDetailsChange}

                                            placeholder="0"

                                            disabled={!sectionEditing.credits}

                                        />

                                    </div>

                                </div>

                            </div>

                            <div className="section-card">

                                <div className="section-card-header">
                                    <h3>Organization  Logo</h3>
                                    <div className="section-card-actions">
                                        {!sectionEditing.logo ? (
                                            <button type="button" className="edit-section-btn" onClick={() => startSectionEdit('logo')}>
                                                <i className="fas fa-pen"></i> Edit
                                            </button>
                                        ) : (
                                            <>
                                                <button type="button" className="save-section-btn" onClick={() => saveSectionEdit('logo')}>
                                                    <i className="fas fa-check"></i> Save
                                                </button>
                                                <button type="button" className="cancel-section-btn" onClick={() => cancelSectionEdit('logo')}>
                                                    <i className="fas fa-times"></i> Cancel
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div className="logo-upload">

                                    {orgDetails.logoPreview ? (

                                        <div className="logo-preview">

                                            <img src={orgDetails.logoPreview} alt="Logo" />

                                            <button

                                                className="remove-logo"

                                                onClick={() => setOrgDetails(prev => ({ ...prev, logo: null, logoPreview: null }))}

                                                disabled={!sectionEditing.logo}

                                            >

                                                <i className="fas fa-trash"></i>

                                            </button>

                                        </div>

                                    ) : (

                                        <div className="logo-upload-placeholder">

                                            <i className="fas fa-cloud-upload-alt"></i>

                                            <p>Drag and drop or click to upload</p>

                                            <input

                                                type="file"

                                                id="orgLogo"

                                                accept="image/*"

                                                onChange={handleLogoUpload}

                                                disabled={!sectionEditing.logo}

                                            />

                                            <label htmlFor="orgLogo" className="upload-btn">

                                                Browse Files

                                            </label>

                                        </div>

                                    )}

                                </div>

                            </div>

                        </div>

                    )}



                    {activeTab === 'participants' && (

                        <div className="participants-section">

                            {/* Domain Blacklist - Integrated */}

                            <div className="domain-section">

                                <div className="domain-header">

                                    <div className="domain-title">

                                        <i className="fas fa-shield-alt"></i>

                                        <h4>Domain Blacklist</h4>

                                    </div>

                                    <span className="domain-count">{blacklistedDomains.length} domain{blacklistedDomains.length !== 1 ? 's' : ''}</span>

                                </div>

                                <div className="domain-controls">

                                    <div className="domain-input-group">

                                        <input

                                            type="text"

                                            placeholder="Enter domain (e.g., gmail.com)"

                                            value={domainInput}

                                            onChange={(e) => setDomainInput(e.target.value)}

                                            onKeyPress={(e) => e.key === 'Enter' && addDomain()}

                                        />

                                        <button className="add-domain-btn" onClick={addDomain}>

                                            <i className={`fas ${editingDomainIndex !== null ? 'fa-save' : 'fa-plus'}`}></i>

                                            {editingDomainIndex !== null ? 'Update' : 'Add'}

                                        </button>

                                    </div>

                                    <div className="domain-list">

                                        {blacklistedDomains.length > 0 ? (

                                            blacklistedDomains.map((domain, index) => (

                                                <div key={index} className="domain-tag">

                                                    <span>{domain}</span>

                                                    <div className="tag-actions">

                                                        <button onClick={() => editDomain(index)} title="Edit">

                                                            <i className="fas fa-pencil-alt"></i>

                                                        </button>

                                                        <button onClick={() => deleteDomain(index)} title="Delete">

                                                            <i className="fas fa-times"></i>

                                                        </button>

                                                    </div>

                                                </div>

                                            ))

                                        ) : (

                                            <div className="domain-empty">

                                                <i className="fas fa-shield-alt"></i>

                                                <p>No domains blacklisted</p>

                                            </div>

                                        )}

                                    </div>

                                </div>

                            </div>



                            {/* Add Participant Form */}

                            <div className="add-participant-section">

                                <div className="section-header">

                                    <h4>

                                        <i className={`fas ${isEditingParticipant ? 'fa-edit' : 'fa-user-plus'}`}></i>

                                        {isEditingParticipant ? 'Edit Participant' : 'Add New Participant'}

                                    </h4>

                                    <button className="sample-csv-btn" onClick={downloadSampleCSV}>

                                        <i className="fas fa-download"></i> Download CSV Template

                                    </button>

                                </div>



                                <div className="csv-upload">

                                    <div className="csv-upload-content">

                                        <i className="fas fa-file-csv"></i>

                                        <p>Bulk upload participants via CSV file</p>

                                        <input

                                            type="file"

                                            id="csvFile"

                                            accept=".csv"

                                            onChange={handleCSVUpload}

                                        />

                                        <label htmlFor="csvFile" className="csv-upload-btn">

                                            Choose CSV File

                                        </label>

                                    </div>

                                </div>



                                <div className="divider">

                                    <span>OR ADD MANUALLY</span>

                                </div>



                                <div className="participant-form">

                                    <div className="form-grid">

                                        {/* Name and Email in one row */}

                                        <div className="form-group">

                                            <label>Full Name <span className="required">*</span></label>

                                            <input

                                                type="text"

                                                name="name"

                                                disabled={isEditingParticipant}

                                                value={newParticipant.name}

                                                onChange={handleParticipantChange}

                                                placeholder="John Doe"

                                            />

                                        </div>

                                        <div className="form-group">

                                            <label>Email Address <span className="required">*</span></label>

                                            <input

                                                type="email"

                                                name="email"

                                                disabled={isEditingParticipant}

                                                value={newParticipant.email}

                                                onChange={handleParticipantChange}

                                                placeholder="user@company.com"

                                            />

                                        </div>



                                        <div className="form-group">

                                            <label>Phone</label>

                                            <input

                                                type="tel"

                                                name="phone"

                                                value={newParticipant.phone}

                                                onChange={handleParticipantChange}

                                                placeholder="+91 98765 43210"

                                            />

                                        </div>

                                        {isEditingParticipant && (
                                            <div className="form-group">

                                                <label>Status</label>

                                                <select

                                                    name="status"

                                                    value={newParticipant.status}

                                                    onChange={handleParticipantChange}

                                                >

                                                    <option value="Active">Active</option>

                                                    <option value="Inactive">Inactive</option>

                                                </select>

                                            </div>
                                        )}



                                        <div className="form-group">

                                            <label>Organisation</label>

                                            <input

                                                type="text"

                                                name="organisation"

                                                value={newParticipant.organisation}

                                                onChange={handleParticipantChange}

                                                placeholder="e.g., ZdotApps"

                                            />

                                        </div>



                                        <div className="form-group">

                                            <label>Department</label>

                                            <input

                                                type="text"

                                                name="department"

                                                value={newParticipant.department}

                                                onChange={handleParticipantChange}

                                                placeholder="e.g., Engineering"

                                            />

                                        </div>



                                        <div className="form-group">

                                            <label>Designation</label>

                                            <input

                                                type="text"

                                                name="designation"

                                                value={newParticipant.designation}

                                                onChange={handleParticipantChange}

                                                placeholder="e.g., Architect"

                                            />

                                        </div>



                                        <div className="form-group">

                                            <label>Location</label>

                                            <input

                                                type="text"

                                                name="location"

                                                value={newParticipant.location}

                                                onChange={handleParticipantChange}

                                                placeholder="e.g., Hyderabad"

                                            />

                                        </div>



                                        <div className="form-group full-width">

                                            <label>Expertise Subjects</label>

                                            <input

                                                type="text"

                                                name="expertiseSubjects"

                                                value={Array.isArray(newParticipant.expertiseSubjects) ? newParticipant.expertiseSubjects.join(', ') : ''}

                                                onChange={handleExpertiseChange}

                                                placeholder="React, Node.js, Python, SQL"

                                            />

                                            <span className="field-hint">Separate multiple subjects with commas</span>

                                        </div>

                                    </div>



                                    <div className="form-actions">

                                        <button className="add-btn" onClick={addParticipant}>

                                            <i className={`fas ${isEditingParticipant ? 'fa-save' : 'fa-user-plus'}`}></i>

                                            {isEditingParticipant ? 'Update Participant' : 'Add Participant'}

                                        </button>

                                        {isEditingParticipant && (

                                            <button className="cancel-edit-btn" onClick={() => {

                                                setIsEditingParticipant(false);

                                                setEditingParticipantIndex(null);

                                                setNewParticipant({

                                                    name: '', email: '', phone: '', organisation: '', department: '', designation: '',

                                                    expertiseSubjects: [], location: '', status: 'Active'

                                                });

                                            }}>

                                                Cancel Edit

                                            </button>

                                        )}

                                    </div>

                                </div>

                            </div>



                            {/* Participants Registry */}

                            <div className="registry-section">

                                <div className="registry-header">

                                    <div className="registry-title">

                                        <i className="fas fa-users"></i>

                                        <h4>Participants Registry</h4>

                                        <span className="participant-count">{participants.length} total</span>

                                    </div>

                                    <div className="registry-search">

                                        <i className="fas fa-search"></i>

                                        <input

                                            type="text"

                                            placeholder="Search by name, email, organisation or department..."

                                            value={searchTerm}

                                            onChange={(e) => setSearchTerm(e.target.value)}

                                        />

                                    </div>

                                </div>



                                <div className="participants-table">

                                    {isParticipantsLoading ? (

                                        <div className="empty-state">

                                            <i className="fas fa-users"></i>

                                            <h5>Loading participants...</h5>

                                        </div>

                                    ) : participantsLoadError ? (

                                        <div className="empty-state">

                                            <i className="fas fa-users"></i>

                                            <h5>{participantsLoadError}</h5>

                                            <button className="add-btn" onClick={retryLoadParticipants}>

                                                Retry

                                            </button>

                                        </div>

                                    ) : filteredParticipants.length > 0 ? (

                                        <div className="table-responsive">

                                            <table>

                                                <thead>

                                                    <tr>

                                                        <th>Name</th>

                                                        <th>Email</th>

                                                        <th>Contact</th>

                                                        <th>Organisation</th>

                                                        <th>Department</th>

                                                        <th>Designation</th>

                                                        <th>Status</th>

                                                        <th>Actions</th>

                                                    </tr>

                                                </thead>

                                                <tbody>

                                                    {filteredParticipants.map((participant, index) => (

                                                        <tr key={index} className={participant.needsApproval ? 'needs-approval' : ''}>

                                                            <td>

                                                                <div className="name-cell">

                                                                    <span className="participant-name">{participant.name || '-'}</span>

                                                                </div>

                                                            </td>

                                                            <td>

                                                                <div className="email-cell">

                                                                    <span>{participant.email}</span>

                                                                    {participant.needsApproval && (

                                                                        <span className="warning-badge" title="Blacklisted Domain - Approved">

                                                                            <i className="fas fa-exclamation-triangle"></i>

                                                                        </span>

                                                                    )}

                                                                </div>

                                                            </td>

                                                            <td>{participant.phone || '-'}</td>

                                                            <td>{participant.organisation || '-'}</td>

                                                            <td>{participant.department || '-'}</td>

                                                            <td>{participant.designation || '-'}</td>

                                                            <td>

                                                                <span className={`status-pill ${participant.status?.toLowerCase() || 'active'}`}>

                                                                    {participant.status || 'Active'}

                                                                </span>

                                                            </td>

                                                            <td>

                                                                <div className="action-btns">

                                                                    <button

                                                                        className="edit-btn"

                                                                        onClick={() => handleEditParticipant(index)}

                                                                        title="Edit Participant"

                                                                    >

                                                                        <i className="fas fa-edit"></i>

                                                                    </button>

                                                                    <button

                                                                        className="delete-btn"

                                                                        onClick={() => removeParticipant(index)}

                                                                        title="Delete Participant"

                                                                        disabled={isDeletingParticipant && deletingParticipantId === participant?.id_participant}

                                                                    >

                                                                        <i className="fas fa-trash"></i>

                                                                    </button>

                                                                </div>

                                                            </td>

                                                        </tr>

                                                    ))}

                                                </tbody>

                                            </table>

                                        </div>

                                    ) : (

                                        <div className="empty-state">

                                            <i className="fas fa-users"></i>

                                            <h5>No Participants Added</h5>

                                            <p>Add your first participant using the form above or bulk upload via CSV</p>

                                        </div>

                                    )}

                                </div>

                            </div>

                        </div>

                    )}

                </div>



                {/* Domain Approval Modal */}

                {showApproval && (

                    <div className="approval-overlay">

                        <div className="approval-modal">

                            <div className="approval-header">

                                <i className="fas fa-shield-alt"></i>

                                <h4>Domain Approval Required</h4>

                            </div>

                            <div className="approval-body">

                                <p><strong>{pendingParticipant?.email}</strong></p>

                                <p>This email belongs to a blacklisted domain.</p>

                                <p className="approval-question">Do you want to add this participant with explicit approval?</p>

                            </div>

                            <div className="approval-footer">

                                <button className="reject-btn" onClick={() => { 

                                    setShowApproval(false); 

                                    setPendingParticipant(null); 

                                }}>

                                    Reject

                                </button>

                                <button className="approve-btn" onClick={approveParticipant}>

                                    Approve & Add

                                </button>

                            </div>

                        </div>

                    </div>

                )}



                {/* Modal Footer */}

                <div className="modal-footer">

                    <button className="cancel-btn" onClick={onClose}>

                        Cancel

                    </button>

                    <button className="save-btn" onClick={handleSave} disabled={isSaving}>

                        <i className="fas fa-check-circle"></i>

                        {isSaving ? 'Saving...' : 'Save Changes'}

                    </button>

                </div>

            </div>

        </div>

    )

}