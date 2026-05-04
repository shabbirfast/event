import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import MeetingParticipantField, {
  CHIEF_GUEST_PARTICIPANT_NAMES,
  MEETING_PARTICIPANT_GROUPS,
  MEETING_PARTICIPANT_NAMES,
  resolveParticipantSelections,
} from './components/MeetingParticipantField'
import {
  DEFAULT_VENUE_CENTER,
  RecenterVenueMap,
  VenueMapEvents,
  venueMarkerIcon,
} from './components/VenueMapHelpers'


const eventTypeOptions = [
  'VVIP Visit',
  'Political Gathering',
  'Religious Process',
  'Vaccination Meeting',
  'Polio Meeting',
  'Other',
]

const eventTypeOtherPresets = [
  'Workshop / Seminar',
  'Sports event',
  'Cultural event',
  'Training',
  'Public hearing',
  'Memorial / commemoration',
  'Other (describe in event description)',
]

const userTypeOptions = ['District', 'Security Division', 'General User']
const hostedByOptions = ['Sindh Police', 'Other']
const createEventId = () => {
  const randomPart = Math.floor(Math.random() * 46656)
    .toString(36)
    .toUpperCase()
    .padStart(3, '0')
  return `EV-ID-${randomPart}`
}

const createTimelineId = () => {
  const randomPart = Math.floor(Math.random() * 46656)
    .toString(36)
    .toUpperCase()
    .padStart(3, '0')
  return `TL-ID-${randomPart}`
}

const createDiscussionId = () => {
  const randomPart = Math.floor(Math.random() * 46656)
    .toString(36)
    .toUpperCase()
    .padStart(3, '0')
  return `DS-ID-${randomPart}`
}

const createCommitteeId = () => {
  const randomPart = Math.floor(Math.random() * 46656)
    .toString(36)
    .toUpperCase()
    .padStart(3, '0')
  return `CM-ID-${randomPart}`
}

const createTimelineTaskId = () => {
  const randomPart = Math.floor(Math.random() * 46656)
    .toString(36)
    .toUpperCase()
    .padStart(3, '0')
  return `TSK-ID-${randomPart}`
}

const createEmptyTimelineTask = () => ({
  taskId: createTimelineTaskId(),
  description: '',
  deadline: '',
  startDateTime: '',
  referralDocument: null,
  complianceReports: null,
  timelineMonitoredBy: [],
  taskAssignedTo: [],
  toBeDiscussedWith: [],
  committeComposition: [],
  monitorRemarksStatus: '',
  acceptedByIGP: false,
})

const createEmptyDiscussionTask = () => ({
  ...createEmptyTimelineTask(),
  discussedDateTime: '',
})

const createEmptyCommitteeTask = () => ({
  ...createEmptyTimelineTask(),
  chairman: [],
  secretary: [],
  members: [],
})

const timelineMonitorRemarksOptions = [
  'Accepted',
  'Pending',
  'Referred by',
  'Rejected',
]

const createMeetingNoticeId = () => {
  const randomPart = Math.floor(Math.random() * 46656)
    .toString(36)
    .toUpperCase()
    .padStart(3, '0')
  return `MN-ID-${randomPart}`
}

const createMeetingConductedByMember = () => ({
  rosterName: '',
  customName: '',
  participationType: '',
  attendanceMode: '',
})

const createInformalMeetingParticipant = () => ({
  participantName: '',
  participantType: '',
})

const initialForm = {
  eventId: createEventId(),
  eventDescription: '',
  eventType: '',
  eventTypeOther: '',
  chiefGuestSelections: [],
  userType: '',
  chineseCount: 0,
  otherForeignersCount: 0,
  maximumExpectedParticipantsAtOneTime: 0,
  otherParticipatingPersonalities: [''],
  eventStartDateTime: '',
  eventEndDateTime: '',
  startDateTime: '',
  endDateTime: '',
  hostedByList: [{ hostedBy: '', hostName: '', hostContactNumber: '' }],
  mainVenueLocationQuery: '',
  mainVenueLatitude: '',
  mainVenueLongitude: '',
  specialBranchSecurityPlanAttachment: null,
  previousSecurityPlanAttachment: null,
  presentationAttachment: null,
  otherAttachment: null,
  districtResourceForceCount: 0,
  districtResourceTransportCount: 0,
  districtResourceLetters: [null],
  rangeResourceForceCount: 0,
  rangeResourceTransportCount: 0,
  rangeResourceLetters: [null],
  cpoResourceForceCount: 0,
  cpoResourceTransportCount: 0,
  cpoResourceFundsCount: 0,
  cpoResourceLetters: [null],
  districtDeployedForceCount: 0,
  districtDeployedTransportCount: 0,
  districtDeployedLetters: [null],
  rangeZoneDeployedForceCount: 0,
  rangeZoneDeployedTransportCount: 0,
  rangeZoneDeployedLetters: [null],
  cpoDeployedForceCount: 0,
  cpoDeployedTransportCount: 0,
  cpoDeployedFundsCount: 0,
  cpoDeployedLetters: [null],
  remarksByDigRangeZone: '',
  remarksByAddIgKarachiAddIgOps: '',
  remarksByAigOperations: '',
  remarksByIg: '',
}

const initialTasksTimelineForm = {
  tasksTimelineId: createTimelineId(),
  tasks: [createEmptyTimelineTask()],
}

const initialDiscussionForm = {
  discussionId: createDiscussionId(),
  tasks: [createEmptyDiscussionTask()],
}

const initialCommitteeForm = {
  committeeId: createCommitteeId(),
  tasks: [createEmptyCommitteeTask()],
  committeeReportAttachment: null,
  signedCommitteeOrderAttachment: null,
}

const initialMeetingNoticeForm = {
  meetingNoticeId: createMeetingNoticeId(),
  meetingType: 'Inhouse',
  subject: '',
  noticeDescription: '',
  meetingDate: '',
  meetingTime: '',
  meetingLocation: '',
  meetingLatitude: '',
  meetingLongitude: '',
  lastMeetingInSystem: 'yes',
  lastMeetingEventId: '',
  lastMeetingTaskTimelineId: '',
  lastMeetingDiscussionId: '',
  lastMeetingCommitteeOrderId: '',
  lastMeetingLookupHint: 'idle',
  lastMeetingLookupMessage: '',
  lastMeetingExternalDetails: '',
  lastMeetingExternalAttachment: null,
  lastMeetingIntimationLetter: null,
  chairedBy: [],
  secretaryHost: [],
  meetingConductedBy: [createMeetingConductedByMember()],
  meetingMinutes: '',
  meetingMinutesAttachment: null,
  informalLetterAttachment: null,
  informalInstructions: '',
  informalInstructionsAttachment: null,
  informalMeetingParticipants: [createInformalMeetingParticipant()],
  signedMeetingOrderAttachment: null,
  attachedPresentation: null,
}

const dummyEvents = [
  {
    id: 'EVT-20260420-101',
    district: 'District East',
    eventType: 'VVIP Visit',
    userType: 'Security Division',
    startDateTime: '2026-04-22T10:00',
    status: 'Approved',
    riskLevel: 'High',
    totalForeigners: 14,
    documentType: 'Attach Security Plan',
  },
  {
    id: 'EVT-20260420-112',
    district: 'District West',
    eventType: 'Political Gathering',
    userType: 'District',
    startDateTime: '2026-04-23T16:00',
    status: 'Pending',
    riskLevel: 'Medium',
    totalForeigners: 3,
    documentType: 'Letter of HR Provision',
  },
  {
    id: 'EVT-20260420-119',
    district: 'District Central',
    eventType: 'Religious Process',
    userType: 'General User',
    startDateTime: '2026-04-24T08:30',
    status: 'Approved',
    riskLevel: 'Medium',
    totalForeigners: 1,
    documentType: 'Letter of HR Provision',
  },
  {
    id: 'EVT-20260420-123',
    district: 'District Korangi',
    eventType: 'Polio Meeting',
    userType: 'District',
    startDateTime: '2026-04-25T11:00',
    status: 'Closed',
    riskLevel: 'Low',
    totalForeigners: 0,
    documentType: 'Letter of HR Provision',
  },
  {
    id: 'EVT-20260420-131',
    district: 'District East',
    eventType: 'Vaccination Meeting',
    userType: 'Security Division',
    startDateTime: '2026-04-26T13:00',
    status: 'Escalated',
    riskLevel: 'High',
    totalForeigners: 6,
    documentType: 'Attach Security Plan',
  },
  {
    id: 'EVT-20260420-139',
    district: 'District Central',
    eventType: 'Other',
    userType: 'General User',
    startDateTime: '2026-04-27T15:45',
    status: 'Pending',
    riskLevel: 'Low',
    totalForeigners: 2,
    documentType: 'Letter of HR Provision',
  },
]

const getEventTypeText = (formData) =>
  formData.eventType === 'Other' ? formData.eventTypeOther : formData.eventType

const getChiefGuestText = (formData) =>
  resolveParticipantSelections(formData.chiefGuestSelections ?? []).join('; ')

const THEME_STORAGE_KEY = 'event-app-theme'

/** Demo + runtime archive: prior meetings by Meeting Id */
const INITIAL_MEETING_NOTICE_ARCHIVE = [
  {
    meetingNoticeId: 'MN-ID-DEM',
    subject: 'Quarterly coordination — prior session',
    meetingDate: '2026-04-20',
    meetingTime: '10:00',
    meetingType: 'Inhouse',
  },
]

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [activePage, setActivePage] = useState('home')
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_STORAGE_KEY) || 'dark')
  const [reportFilters, setReportFilters] = useState({
    district: 'All',
    status: 'All',
    riskLevel: 'All',
    eventType: 'All',
  })
  const [loginData, setLoginData] = useState({ email: '', password: '' })
  const [formData, setFormData] = useState(initialForm)
  const [submittedData, setSubmittedData] = useState(null)
  const [tasksTimelineData, setTasksTimelineData] = useState(initialTasksTimelineForm)
  const [submittedTasksTimelineData, setSubmittedTasksTimelineData] = useState(null)
  const [discussionData, setDiscussionData] = useState(initialDiscussionForm)
  const [submittedDiscussionData, setSubmittedDiscussionData] = useState(null)
  const [committeeData, setCommitteeData] = useState(initialCommitteeForm)
  const [submittedCommitteeData, setSubmittedCommitteeData] = useState(null)
  const [meetingNoticeData, setMeetingNoticeData] = useState(initialMeetingNoticeForm)
  const [submittedMeetingNoticeData, setSubmittedMeetingNoticeData] = useState(null)
  const [meetingNoticeArchive, setMeetingNoticeArchive] = useState(() => [
    ...INITIAL_MEETING_NOTICE_ARCHIVE,
  ])
  const [mainVenueMapCenter, setMainVenueMapCenter] = useState(DEFAULT_VENUE_CENTER)
  const [mainVenueMapZoom, setMainVenueMapZoom] = useState(12)
  const [mainVenueLookupState, setMainVenueLookupState] = useState({
    loading: false,
    message: '',
    status: 'idle',
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  }, [theme])

  const totalForeigners = Number(formData.chineseCount) + Number(formData.otherForeignersCount)
  const totalRequiredForce =
    Number(formData.districtResourceForceCount || 0) +
    Number(formData.rangeResourceForceCount || 0) +
    Number(formData.cpoResourceForceCount || 0)
  const totalRequiredTransport =
    Number(formData.districtResourceTransportCount || 0) +
    Number(formData.rangeResourceTransportCount || 0) +
    Number(formData.cpoResourceTransportCount || 0)
  const totalRequiredFund = Number(formData.cpoResourceFundsCount || 0)
  const totalForceToBeDeployed = totalRequiredForce + totalRequiredTransport + totalRequiredFund
  const totalDeployedForce =
    Number(formData.districtDeployedForceCount || 0) +
    Number(formData.rangeZoneDeployedForceCount || 0) +
    Number(formData.cpoDeployedForceCount || 0)
  const totalDeployedTransport =
    Number(formData.districtDeployedTransportCount || 0) +
    Number(formData.rangeZoneDeployedTransportCount || 0) +
    Number(formData.cpoDeployedTransportCount || 0)
  const totalDeployedFund = Number(formData.cpoDeployedFundsCount || 0)
  const totalForceDeployed = totalDeployedForce + totalDeployedTransport + totalDeployedFund
  const forceDeploymentDifference = totalDeployedForce - totalRequiredForce
  const transportDeploymentDifference = totalDeployedTransport - totalRequiredTransport
  const fundDeploymentDifference = totalDeployedFund - totalRequiredFund
  const forceDeploymentBalanced = forceDeploymentDifference === 0
  const transportDeploymentBalanced = transportDeploymentDifference === 0
  const fundDeploymentBalanced = fundDeploymentDifference === 0
  const filteredEvents = useMemo(
    () =>
      dummyEvents.filter((event) => {
        if (reportFilters.district !== 'All' && event.district !== reportFilters.district) {
          return false
        }
        if (reportFilters.status !== 'All' && event.status !== reportFilters.status) {
          return false
        }
        if (reportFilters.riskLevel !== 'All' && event.riskLevel !== reportFilters.riskLevel) {
          return false
        }
        if (reportFilters.eventType !== 'All' && event.eventType !== reportFilters.eventType) {
          return false
        }
        return true
      }),
    [reportFilters],
  )

  const reportData = useMemo(() => {
    const totalEvents = filteredEvents.length
    const approvedEvents = filteredEvents.filter((event) => event.status === 'Approved').length
    const pendingEvents = filteredEvents.filter((event) => event.status === 'Pending').length
    const escalatedEvents = filteredEvents.filter((event) => event.status === 'Escalated').length
    const foreignersTotal = filteredEvents.reduce(
      (sum, event) => sum + event.totalForeigners,
      0,
    )

    const eventTypeCounts = filteredEvents.reduce((acc, event) => {
      acc[event.eventType] = (acc[event.eventType] ?? 0) + 1
      return acc
    }, {})

    const maxTypeCount = Math.max(1, ...Object.values(eventTypeCounts))
    const eventTypeSeries = Object.entries(eventTypeCounts)
      .map(([type, count]) => ({
        type,
        count,
        percent: totalEvents > 0 ? Math.round((count / totalEvents) * 100) : 0,
        width: Math.round((count / maxTypeCount) * 100),
      }))
      .sort((a, b) => b.count - a.count)

    return {
      totalEvents,
      approvedEvents,
      pendingEvents,
      escalatedEvents,
      foreignersTotal,
      eventTypeSeries,
    }
  }, [filteredEvents])

  const reportOptions = useMemo(() => {
    const buildOptions = (key) =>
      ['All', ...new Set(dummyEvents.map((event) => event[key]))]

    return {
      districts: buildOptions('district'),
      statuses: buildOptions('status'),
      risks: buildOptions('riskLevel'),
      eventTypes: buildOptions('eventType'),
    }
  }, [])

  const handleLoginSubmit = (event) => {
    event.preventDefault()
    if (!loginData.email || !loginData.password) {
      return
    }
    setIsAuthenticated(true)
  }

  const handleQuickLogin = (userType) => {
    setFormData((prev) => ({ ...initialForm, eventId: createEventId(), userType }))
    setSubmittedData(null)
    setActivePage('home')
    setIsAuthenticated(true)
  }

  const handleLoginChange = (event) => {
    const { name, value } = event.target
    setLoginData((prev) => ({ ...prev, [name]: value }))
  }

  const handleFormChange = (event) => {
    const { name, value } = event.target
    if (name === 'eventType' && value !== 'Other') {
      setFormData((prev) => ({ ...prev, eventType: value, eventTypeOther: '' }))
      return
    }
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleCountChange = (event) => {
    const { name, value } = event.target
    const parsedValue = Number(value)
    setFormData((prev) => ({
      ...prev,
      [name]: Number.isNaN(parsedValue) ? 0 : Math.max(0, parsedValue),
    }))
  }

  const handleHostedByChange = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      hostedByList: prev.hostedByList.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]: value,
              ...(field === 'hostedBy' && value !== 'Other' ? { hostContactNumber: '' } : {}),
            }
          : item,
      ),
    }))
  }

  const addHostedByRow = () => {
    setFormData((prev) => ({
      ...prev,
      hostedByList: [...prev.hostedByList, { hostedBy: '', hostName: '', hostContactNumber: '' }],
    }))
  }

  const removeHostedByRow = (index) => {
    setFormData((prev) => {
      if (prev.hostedByList.length === 1) {
        return prev
      }
      return {
        ...prev,
        hostedByList: prev.hostedByList.filter((_, itemIndex) => itemIndex !== index),
      }
    })
  }

  const handleOtherParticipatingPersonalityChange = (index, value) => {
    setFormData((prev) => ({
      ...prev,
      otherParticipatingPersonalities: prev.otherParticipatingPersonalities.map((item, itemIndex) =>
        itemIndex === index ? value : item,
      ),
    }))
  }

  const addOtherParticipatingPersonality = () => {
    setFormData((prev) => ({
      ...prev,
      otherParticipatingPersonalities: [...prev.otherParticipatingPersonalities, ''],
    }))
  }

  const removeOtherParticipatingPersonality = (index) => {
    setFormData((prev) => {
      if (prev.otherParticipatingPersonalities.length === 1) {
        return prev
      }
      return {
        ...prev,
        otherParticipatingPersonalities: prev.otherParticipatingPersonalities.filter(
          (_, itemIndex) => itemIndex !== index,
        ),
      }
    })
  }

  const handleFileChange = (event) => {
    const { name } = event.target
    const selectedFile = event.target.files?.[0] ?? null
    setFormData((prev) => ({ ...prev, [name]: selectedFile }))
  }

  const handleResourceLetterFileChange = (field, index, event) => {
    const selectedFile = event.target.files?.[0] ?? null
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].map((item, itemIndex) => (itemIndex === index ? selectedFile : item)),
    }))
  }

  const addResourceLetterRow = (field) => {
    setFormData((prev) => ({
      ...prev,
      [field]: [...prev[field], null],
    }))
  }

  const removeResourceLetterRow = (field, index) => {
    setFormData((prev) => {
      if (prev[field].length === 1) {
        return prev
      }
      return {
        ...prev,
        [field]: prev[field].filter((_, itemIndex) => itemIndex !== index),
      }
    })
  }

  const lookupMainVenueCoordinates = async () => {
    const query = formData.mainVenueLocationQuery.trim()
    if (!query) {
      setMainVenueLookupState({
        loading: false,
        message: 'Enter a location first.',
        status: 'error',
      })
      return
    }

    try {
      setMainVenueLookupState({
        loading: true,
        message: 'Searching location...',
        status: 'loading',
      })
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
          query,
        )}`,
      )
      if (!response.ok) {
        throw new Error('Location lookup failed')
      }
      const results = await response.json()
      const first = results?.[0]
      if (!first) {
        setMainVenueLookupState({
          loading: false,
          message: 'No location found. Try a more specific search.',
          status: 'error',
        })
        return
      }
      setFormData((prev) => ({
        ...prev,
        mainVenueLocationQuery: first.display_name || prev.mainVenueLocationQuery,
        mainVenueLatitude: first.lat || '',
        mainVenueLongitude: first.lon || '',
      }))
      const lat = Number(first.lat)
      const lng = Number(first.lon)
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        setMainVenueMapCenter([lat, lng])
        setMainVenueMapZoom(15)
      }
      setMainVenueLookupState({
        loading: false,
        message: 'Location selected. Latitude/Longitude filled automatically.',
        status: 'success',
      })
    } catch {
      setMainVenueLookupState({
        loading: false,
        message: 'Could not fetch coordinates right now.',
        status: 'error',
      })
    }
  }

  const handleVenueMapSelect = (lat, lng) => {
    setFormData((prev) => ({
      ...prev,
      mainVenueLatitude: lat.toFixed(6),
      mainVenueLongitude: lng.toFixed(6),
    }))
    setMainVenueMapCenter([lat, lng])
    setMainVenueMapZoom(16)
    setMainVenueLookupState({
      loading: false,
      message: 'Location selected from map.',
      status: 'success',
    })
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const payload = {
      ...formData,
      eventTypeText: getEventTypeText(formData),
      chiefGuestText: getChiefGuestText(formData),
      chiefGuestResolved: resolveParticipantSelections(formData.chiefGuestSelections ?? []),
      totalForceToBeDeployed,
      totalRequiredForce,
      totalRequiredTransport,
      totalRequiredFund,
      totalDeployedForce,
      totalDeployedTransport,
      totalDeployedFund,
      totalForceDeployed,
      forceDeploymentDifference,
      transportDeploymentDifference,
      fundDeploymentDifference,
      totalForeigners,
      specialBranchSecurityPlanAttachmentName:
        formData.specialBranchSecurityPlanAttachment?.name ?? '',
      previousSecurityPlanAttachmentName: formData.previousSecurityPlanAttachment?.name ?? '',
      presentationAttachmentName: formData.presentationAttachment?.name ?? '',
      otherAttachmentName: formData.otherAttachment?.name ?? '',
      districtResourceLetterNames: formData.districtResourceLetters
        .map((file) => file?.name ?? '')
        .filter(Boolean),
      rangeResourceLetterNames: formData.rangeResourceLetters
        .map((file) => file?.name ?? '')
        .filter(Boolean),
      cpoResourceLetterNames: formData.cpoResourceLetters
        .map((file) => file?.name ?? '')
        .filter(Boolean),
      districtDeployedLetterNames: formData.districtDeployedLetters
        .map((file) => file?.name ?? '')
        .filter(Boolean),
      rangeZoneDeployedLetterNames: formData.rangeZoneDeployedLetters
        .map((file) => file?.name ?? '')
        .filter(Boolean),
      cpoDeployedLetterNames: formData.cpoDeployedLetters
        .map((file) => file?.name ?? '')
        .filter(Boolean),
      hostedByList: formData.hostedByList
        .map((item) => ({
          hostedBy: item.hostedBy.trim(),
          hostName: item.hostName.trim(),
          hostContactNumber: item.hostedBy === 'Other' ? item.hostContactNumber.trim() : '',
        }))
        .filter((item) => item.hostedBy && item.hostName),
      otherParticipatingPersonalities: formData.otherParticipatingPersonalities
        .map((item) => item.trim())
        .filter(Boolean),
      mainVenueMapSearchLink: formData.mainVenueLocationQuery.trim()
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            formData.mainVenueLocationQuery.trim(),
          )}`
        : '',
    }
    setSubmittedData(payload)
  }

  const handleFilterChange = (event) => {
    const { name, value } = event.target
    setReportFilters((prev) => ({ ...prev, [name]: value }))
  }

  const handleTasksTimelineTaskChange = (taskIndex, event) => {
    const { name, value, type, checked } = event.target
    const nextValue = type === 'checkbox' ? checked : value
    setTasksTimelineData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task, i) =>
        i === taskIndex ? { ...task, [name]: nextValue } : task,
      ),
    }))
  }

  const handleTasksTimelineTaskFileChange = (taskIndex, fieldName, event) => {
    const selectedFile = event.target.files?.[0] ?? null
    setTasksTimelineData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task, i) =>
        i === taskIndex ? { ...task, [fieldName]: selectedFile } : task,
      ),
    }))
  }

  const setTasksTimelineMonitorField = (taskIndex, nextSelections) => {
    setTasksTimelineData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task, i) =>
        i === taskIndex ? { ...task, timelineMonitoredBy: nextSelections } : task,
      ),
    }))
  }

  const setTasksTimelineParticipantField = (taskIndex, fieldName, nextSelections) => {
    setTasksTimelineData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task, i) =>
        i === taskIndex ? { ...task, [fieldName]: nextSelections } : task,
      ),
    }))
  }

  const addTasksTimelineTask = () => {
    setTasksTimelineData((prev) => ({
      ...prev,
      tasks: [...prev.tasks, createEmptyTimelineTask()],
    }))
  }

  const removeTasksTimelineTask = (taskIndex) => {
    setTasksTimelineData((prev) => {
      if (prev.tasks.length <= 1) {
        return prev
      }
      return {
        ...prev,
        tasks: prev.tasks.filter((_, i) => i !== taskIndex),
      }
    })
  }

  const normalizeTasksTimelineTasksForSubmit = () =>
    tasksTimelineData.tasks.map((task) => {
      const {
        referralDocument,
        complianceReports,
        timelineMonitoredBy,
        taskAssignedTo,
        toBeDiscussedWith,
        committeComposition,
        ...taskRest
      } = task
      const timelineMonitoredByOfficers = (timelineMonitoredBy ?? [])
        .filter((x) => x.type === 'name')
        .slice(0, 1)
      return {
        ...taskRest,
        timelineMonitoredBy: timelineMonitoredByOfficers,
        timelineMonitoredByResolved: resolveParticipantSelections(timelineMonitoredByOfficers),
        taskAssignedTo,
        taskAssignedToResolved: resolveParticipantSelections(taskAssignedTo),
        toBeDiscussedWith,
        toBeDiscussedWithResolved: resolveParticipantSelections(toBeDiscussedWith),
        committeComposition,
        committeCompositionResolved: resolveParticipantSelections(committeComposition),
        referralDocumentName: referralDocument?.name ?? '',
        complianceReportsName: complianceReports?.name ?? '',
      }
    })

  const handleTasksTimelineSubmit = (event) => {
    event.preventDefault()
    const normalizedTasks = normalizeTasksTimelineTasksForSubmit()
    setSubmittedTasksTimelineData({
      tasksTimelineId: tasksTimelineData.tasksTimelineId,
      tasks: normalizedTasks,
    })
  }

  const archiveTasksTimeline = () => {
    const normalizedTasks = normalizeTasksTimelineTasksForSubmit()
    setSubmittedTasksTimelineData({
      status: 'archived',
      archivedAt: new Date().toISOString(),
      tasksTimelineId: tasksTimelineData.tasksTimelineId,
      tasks: normalizedTasks,
    })
  }

  const resetTasksTimelineForm = () => {
    setTasksTimelineData({
      tasksTimelineId: createTimelineId(),
      tasks: [createEmptyTimelineTask()],
    })
    setSubmittedTasksTimelineData(null)
  }

  const handleCommitteeTaskChange = (taskIndex, event) => {
    const { name, value, type, checked } = event.target
    const nextValue = type === 'checkbox' ? checked : value
    setCommitteeData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task, i) =>
        i === taskIndex ? { ...task, [name]: nextValue } : task,
      ),
    }))
  }

  const handleCommitteeTaskFileChange = (taskIndex, fieldName, event) => {
    const selectedFile = event.target.files?.[0] ?? null
    setCommitteeData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task, i) =>
        i === taskIndex ? { ...task, [fieldName]: selectedFile } : task,
      ),
    }))
  }

  const handleCommitteeFormFileChange = (fieldName, event) => {
    const selectedFile = event.target.files?.[0] ?? null
    setCommitteeData((prev) => ({ ...prev, [fieldName]: selectedFile }))
  }

  const setCommitteeMonitorField = (taskIndex, nextSelections) => {
    setCommitteeData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task, i) =>
        i === taskIndex ? { ...task, timelineMonitoredBy: nextSelections } : task,
      ),
    }))
  }

  const setCommitteeParticipantField = (taskIndex, fieldName, nextSelections) => {
    setCommitteeData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task, i) =>
        i === taskIndex ? { ...task, [fieldName]: nextSelections } : task,
      ),
    }))
  }

  const addCommitteeTask = () => {
    setCommitteeData((prev) => ({
      ...prev,
      tasks: [...prev.tasks, createEmptyCommitteeTask()],
    }))
  }

  const removeCommitteeTask = (taskIndex) => {
    setCommitteeData((prev) => {
      if (prev.tasks.length <= 1) {
        return prev
      }
      return {
        ...prev,
        tasks: prev.tasks.filter((_, i) => i !== taskIndex),
      }
    })
  }

  const normalizeCommitteeTasksForSubmit = () =>
    committeeData.tasks.map((task) => {
      const {
        referralDocument,
        complianceReports,
        timelineMonitoredBy,
        chairman,
        secretary,
        members,
        ...taskRest
      } = task
      const timelineMonitoredByOfficers = (timelineMonitoredBy ?? [])
        .filter((x) => x.type === 'name')
        .slice(0, 1)
      return {
        ...taskRest,
        timelineMonitoredBy: timelineMonitoredByOfficers,
        timelineMonitoredByResolved: resolveParticipantSelections(timelineMonitoredByOfficers),
        chairman,
        chairmanResolved: resolveParticipantSelections(chairman),
        secretary,
        secretaryResolved: resolveParticipantSelections(secretary),
        members,
        membersResolved: resolveParticipantSelections(members),
        referralDocumentName: referralDocument?.name ?? '',
        complianceReportsName: complianceReports?.name ?? '',
      }
    })

  const handleCommitteeSubmit = (event) => {
    event.preventDefault()
    const normalizedTasks = normalizeCommitteeTasksForSubmit()
    setSubmittedCommitteeData({
      committeeId: committeeData.committeeId,
      committeeReportAttachmentName: committeeData.committeeReportAttachment?.name ?? '',
      signedCommitteeOrderAttachmentName: committeeData.signedCommitteeOrderAttachment?.name ?? '',
      tasks: normalizedTasks,
    })
  }

  const resetCommitteeForm = () => {
    setCommitteeData({
      committeeId: createCommitteeId(),
      tasks: [createEmptyCommitteeTask()],
      committeeReportAttachment: null,
      signedCommitteeOrderAttachment: null,
    })
    setSubmittedCommitteeData(null)
  }

  const exportCommitteeOrderToWord = () => {
    const payload = {
      committeeId: committeeData.committeeId,
      tasks: normalizeCommitteeTasksForSubmit(),
    }
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Committee Order</title></head><body><h1>Committee Order</h1><pre>${JSON.stringify(
      payload,
      null,
      2,
    )}</pre></body></html>`
    const blob = new Blob([html], { type: 'application/msword' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${committeeData.committeeId || 'committee-order'}.doc`
    document.body.appendChild(anchor)
    anchor.click()
    document.body.removeChild(anchor)
    URL.revokeObjectURL(url)
  }

  const handleDiscussionTaskChange = (taskIndex, event) => {
    const { name, value, type, checked } = event.target
    const nextValue = type === 'checkbox' ? checked : value
    setDiscussionData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task, i) =>
        i === taskIndex ? { ...task, [name]: nextValue } : task,
      ),
    }))
  }

  const handleDiscussionTaskFileChange = (taskIndex, fieldName, event) => {
    const selectedFile = event.target.files?.[0] ?? null
    setDiscussionData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task, i) =>
        i === taskIndex ? { ...task, [fieldName]: selectedFile } : task,
      ),
    }))
  }

  const setDiscussionMonitorField = (taskIndex, nextSelections) => {
    setDiscussionData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task, i) =>
        i === taskIndex ? { ...task, timelineMonitoredBy: nextSelections } : task,
      ),
    }))
  }

  const setDiscussionParticipantField = (taskIndex, fieldName, nextSelections) => {
    setDiscussionData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task, i) =>
        i === taskIndex ? { ...task, [fieldName]: nextSelections } : task,
      ),
    }))
  }

  const addDiscussionTask = () => {
    setDiscussionData((prev) => ({
      ...prev,
      tasks: [...prev.tasks, createEmptyDiscussionTask()],
    }))
  }

  const removeDiscussionTask = (taskIndex) => {
    setDiscussionData((prev) => {
      if (prev.tasks.length <= 1) {
        return prev
      }
      return {
        ...prev,
        tasks: prev.tasks.filter((_, i) => i !== taskIndex),
      }
    })
  }

  const normalizeDiscussionTasksForSubmit = () =>
    discussionData.tasks.map((task) => {
      const {
        referralDocument,
        complianceReports,
        timelineMonitoredBy,
        taskAssignedTo,
        toBeDiscussedWith,
        committeComposition,
        ...taskRest
      } = task
      const timelineMonitoredByOfficers = (timelineMonitoredBy ?? [])
        .filter((x) => x.type === 'name')
        .slice(0, 1)
      return {
        ...taskRest,
        timelineMonitoredBy: timelineMonitoredByOfficers,
        timelineMonitoredByResolved: resolveParticipantSelections(timelineMonitoredByOfficers),
        taskAssignedTo,
        taskAssignedToResolved: resolveParticipantSelections(taskAssignedTo),
        toBeDiscussedWith,
        toBeDiscussedWithResolved: resolveParticipantSelections(toBeDiscussedWith),
        committeComposition,
        committeCompositionResolved: resolveParticipantSelections(committeComposition),
        referralDocumentName: referralDocument?.name ?? '',
        complianceReportsName: complianceReports?.name ?? '',
      }
    })

  const handleDiscussionSubmit = (event) => {
    event.preventDefault()
    const normalizedTasks = normalizeDiscussionTasksForSubmit()
    setSubmittedDiscussionData({
      discussionId: discussionData.discussionId,
      tasks: normalizedTasks,
    })
  }

  const resetDiscussionForm = () => {
    setDiscussionData({
      discussionId: createDiscussionId(),
      tasks: [createEmptyDiscussionTask()],
    })
    setSubmittedDiscussionData(null)
  }

  const handleMeetingNoticeChange = (event) => {
    const { name, value } = event.target
    if (name === 'lastMeetingInSystem' && value === 'yes') {
      setMeetingNoticeData((prev) => ({
        ...prev,
        lastMeetingInSystem: 'yes',
        lastMeetingExternalDetails: '',
        lastMeetingExternalAttachment: null,
        lastMeetingLookupHint: 'idle',
        lastMeetingLookupMessage: '',
      }))
      return
    }
    if (name === 'lastMeetingInSystem' && value === 'no') {
      setMeetingNoticeData((prev) => ({
        ...prev,
        lastMeetingInSystem: 'no',
        lastMeetingEventId: '',
        lastMeetingTaskTimelineId: '',
        lastMeetingDiscussionId: '',
        lastMeetingCommitteeOrderId: '',
        lastMeetingLookupHint: 'idle',
        lastMeetingLookupMessage: '',
      }))
      return
    }
    if (
      name === 'lastMeetingEventId' ||
      name === 'lastMeetingTaskTimelineId' ||
      name === 'lastMeetingDiscussionId' ||
      name === 'lastMeetingCommitteeOrderId'
    ) {
      setMeetingNoticeData((prev) => ({
        ...prev,
        [name]: value,
        lastMeetingLookupHint: 'idle',
        lastMeetingLookupMessage: '',
      }))
      return
    }
    setMeetingNoticeData((prev) => ({ ...prev, [name]: value }))
  }

  const lookupLastMeetingReference = (type) => {
    if (type === 'event') {
      const raw = (meetingNoticeData.lastMeetingEventId ?? '').trim()
      if (!raw) {
        setMeetingNoticeData((prev) => ({
          ...prev,
          lastMeetingLookupHint: 'empty',
          lastMeetingLookupMessage: 'Enter an Event ID first.',
        }))
        return
      }
      const eventMatch = dummyEvents.find((event) => event.id.toUpperCase() === raw.toUpperCase())
      if (!eventMatch) {
        setMeetingNoticeData((prev) => ({
          ...prev,
          lastMeetingLookupHint: 'not-found',
          lastMeetingLookupMessage: `No Event ID found for "${raw}".`,
        }))
        return
      }
      setMeetingNoticeData((prev) => ({
        ...prev,
        lastMeetingLookupHint: 'linked',
        lastMeetingLookupMessage: `Matched Event ID ${eventMatch.id} (${eventMatch.eventType}, ${eventMatch.district}).`,
      }))
      return
    }

    const raw = (meetingNoticeData.lastMeetingTasksTimelineId ?? '').trim()
    if (!raw) {
      setMeetingNoticeData((prev) => ({
        ...prev,
        lastMeetingLookupHint: 'empty',
        lastMeetingLookupMessage: 'Enter a Task timeline ID first.',
      }))
      return
    }

    const timelineCandidates = [
      tasksTimelineData.tasksTimelineId,
      submittedTasksTimelineData?.tasksTimelineId,
    ].filter(Boolean)
    const timelineMatch = timelineCandidates.find((id) => id.toUpperCase() === raw.toUpperCase())

    if (!timelineMatch) {
      setMeetingNoticeData((prev) => ({
        ...prev,
        lastMeetingLookupHint: 'not-found',
        lastMeetingLookupMessage: `No Task timeline ID found for "${raw}".`,
      }))
      return
    }

    setMeetingNoticeData((prev) => ({
      ...prev,
      lastMeetingLookupHint: 'linked',
      lastMeetingLookupMessage: `Matched Task timeline ID ${timelineMatch}.`,
    }))
  }

  const handleMeetingNoticeFileChange = (event) => {
    const { name } = event.target
    const selectedFile = event.target.files?.[0] ?? null
    setMeetingNoticeData((prev) => ({ ...prev, [name]: selectedFile }))
  }

  const setMeetingParticipantField = (field, next) => {
    setMeetingNoticeData((prev) => ({ ...prev, [field]: next }))
  }

  const handleMeetingConductedByMemberChange = (index, field, value) => {
    setMeetingNoticeData((prev) => ({
      ...prev,
      meetingConductedBy: prev.meetingConductedBy.map((member, memberIndex) =>
        memberIndex === index ? { ...member, [field]: value } : member,
      ),
    }))
  }

  const addMeetingConductedByMember = () => {
    setMeetingNoticeData((prev) => ({
      ...prev,
      meetingConductedBy: [...prev.meetingConductedBy, createMeetingConductedByMember()],
    }))
  }

  const removeMeetingConductedByMember = (index) => {
    setMeetingNoticeData((prev) => {
      if (prev.meetingConductedBy.length === 1) {
        return prev
      }
      return {
        ...prev,
        meetingConductedBy: prev.meetingConductedBy.filter((_, memberIndex) => memberIndex !== index),
      }
    })
  }

  const handleInformalParticipantChange = (index, field, value) => {
    setMeetingNoticeData((prev) => ({
      ...prev,
      informalMeetingParticipants: prev.informalMeetingParticipants.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    }))
  }

  const addInformalParticipant = () => {
    setMeetingNoticeData((prev) => ({
      ...prev,
      informalMeetingParticipants: [...prev.informalMeetingParticipants, createInformalMeetingParticipant()],
    }))
  }

  const removeInformalParticipant = (index) => {
    setMeetingNoticeData((prev) => {
      if (prev.informalMeetingParticipants.length === 1) {
        return prev
      }
      return {
        ...prev,
        informalMeetingParticipants: prev.informalMeetingParticipants.filter(
          (_, itemIndex) => itemIndex !== index,
        ),
      }
    })
  }

  const handleMeetingNoticeSubmit = (event) => {
    event.preventDefault()
    const {
      attachedPresentation,
      meetingMinutesAttachment,
      informalLetterAttachment,
      informalInstructionsAttachment,
      informalMeetingParticipants,
      signedMeetingOrderAttachment,
      lastMeetingIntimationLetter,
      lastMeetingExternalAttachment,
      meetingConductedBy,
      chairedBy,
      secretaryHost,
      lastMeetingInSystem: lastMeetingInSystemRaw,
      lastMeetingEventId,
      lastMeetingTaskTimelineId,
      lastMeetingDiscussionId,
      lastMeetingCommitteeOrderId,
      lastMeetingExternalDetails,
      ...rest
    } = meetingNoticeData
    const lastMeetingInSystem = lastMeetingInSystemRaw === 'yes'
    setSubmittedMeetingNoticeData({
      ...rest,
      chairedBy,
      chairedByResolved: resolveParticipantSelections(chairedBy),
      secretaryHost,
      secretaryHostResolved: resolveParticipantSelections(secretaryHost),
      meetingConductedBy: meetingConductedBy
        .map((member) => {
          const memberName = (member.customName || member.rosterName || '').trim()
          return {
            memberName,
            rosterName: member.rosterName || '',
            customName: (member.customName ?? '').trim(),
            participationType: member.participationType,
            attendanceMode: member.attendanceMode,
          }
        })
        .filter(
          (member) =>
            member.memberName &&
            member.participationType &&
            member.attendanceMode,
        ),
      meetingConductedByResolved: meetingConductedBy
        .map((member) => (member.customName || member.rosterName || '').trim())
        .filter(Boolean),
      meetingMinutes: (meetingNoticeData.meetingMinutes ?? '').trim(),
      meetingMinutesAttachmentName: meetingMinutesAttachment?.name ?? '',
      informalLetterAttachmentName: informalLetterAttachment?.name ?? '',
      informalInstructions: (meetingNoticeData.informalInstructions ?? '').trim(),
      informalInstructionsAttachmentName: informalInstructionsAttachment?.name ?? '',
      informalMeetingParticipants: informalMeetingParticipants
        .map((item) => ({
          participantName: item.participantName.trim(),
          participantType: item.participantType,
        }))
        .filter((item) => item.participantName),
      signedMeetingOrderAttachmentName: signedMeetingOrderAttachment?.name ?? '',
      meetingReferences: lastMeetingInSystem
        ? {
            lastMeetingInSystem: true,
            eventId: (lastMeetingEventId ?? '').trim(),
            taskTimelineId: (lastMeetingTaskTimelineId ?? '').trim(),
            discussionId: (lastMeetingDiscussionId ?? '').trim(),
            committeeOrderId: (lastMeetingCommitteeOrderId ?? '').trim(),
            intimationLetterName: lastMeetingIntimationLetter?.name ?? '',
          }
        : {
            lastMeetingInSystem: false,
            externalDetails: (lastMeetingExternalDetails ?? '').trim(),
            externalAttachmentName: lastMeetingExternalAttachment?.name ?? '',
          },
      attachedPresentationName: attachedPresentation?.name ?? '',
    })
    setMeetingNoticeArchive((prev) => {
      const id = meetingNoticeData.meetingNoticeId
      const subject = meetingNoticeData.subject ?? ''
      const meetingDate = meetingNoticeData.meetingDate ?? ''
      const meetingTime = meetingNoticeData.meetingTime ?? ''
      const meetingType = meetingNoticeData.meetingType ?? ''
      if (!id || prev.some((r) => r.meetingNoticeId === id)) {
        return prev
      }
      return [
        ...prev,
        {
          meetingNoticeId: id,
          subject,
          meetingDate,
          meetingTime,
          meetingType,
        },
      ]
    })
  }

  const resetMeetingNoticeForm = () => {
    setMeetingNoticeData({ ...initialMeetingNoticeForm, meetingNoticeId: createMeetingNoticeId() })
    setSubmittedMeetingNoticeData(null)
  }

  const exportMeetingOrderToWord = () => {
    const payload = {
      meetingId: meetingNoticeData.meetingNoticeId,
      data: submittedMeetingNoticeData ?? meetingNoticeData,
    }
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Meeting Order</title></head><body><h1>Meeting Order</h1><pre>${JSON.stringify(
      payload,
      null,
      2,
    )}</pre></body></html>`
    const blob = new Blob([html], { type: 'application/msword' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${meetingNoticeData.meetingNoticeId || 'meeting-order'}.doc`
    document.body.appendChild(anchor)
    anchor.click()
    document.body.removeChild(anchor)
    URL.revokeObjectURL(url)
  }

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  const resetForm = () => {
    setFormData({ ...initialForm, eventId: createEventId() })
    setSubmittedData(null)
  }

  if (!isAuthenticated) {
    return (
      <main className="page">
        <section className="login-shell">
          <article className="brand-panel">
            <p className="eyebrow">Event Command Platform</p>
            <h1>Secure event planning</h1>
            <p>
              Professional incident-ready interface for coordinated event
              reporting, role-based document handling, and rapid approvals.
            </p>
          </article>

          <article className="surface login-card">
            <div className="card-head">
              <h2>Sign In</h2>
              <button className="btn btn-theme" type="button" onClick={toggleTheme}>
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </button>
            </div>
            <p className="muted">Continue to create and submit event records.</p>
            <div className="quick-login-actions">
              <button
                className="btn btn-secondary"
                type="button"
                onClick={() => handleQuickLogin('District')}
              >
                Login as District
              </button>
            </div>
            <form className="grid-form single-column" onSubmit={handleLoginSubmit}>
              <label className="field">
                <span>Email Address</span>
                <input
                  type="email"
                  name="email"
                  value={loginData.email}
                  onChange={handleLoginChange}
                  placeholder="user@example.com"
                  required
                />
              </label>

              <label className="field">
                <span>Password</span>
                <input
                  type="password"
                  name="password"
                  value={loginData.password}
                  onChange={handleLoginChange}
                  placeholder="Enter password"
                  required
                />
              </label>

              <button className="btn btn-primary" type="submit">
                Continue
              </button>
            </form>
          </article>
        </section>
      </main>
    )
  }

  const districtLabel = formData.userType === 'Security Division' ? 'Security Division' : 'District'
  const selectedVenuePosition = (() => {
    const lat = Number(formData.mainVenueLatitude)
    const lng = Number(formData.mainVenueLongitude)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return null
    }
    return [lat, lng]
  })()

  return (
    <main className="page">
      <section className="surface app-shell">
        <header className="top-nav">
          <div className="nav-brand">
            <p className="eyebrow">Event Command Platform</p>
            <h2>Operations Workspace</h2>
          </div>
          <div className="nav-actions">
            <button
              className={`btn ${activePage === 'home' ? 'btn-primary' : 'btn-secondary'}`}
              type="button"
              onClick={() => setActivePage('home')}
            >
              Home
            </button>
            <button
              className={`btn ${
                activePage === 'form' ? 'btn-primary' : 'btn-secondary'
              }`}
              type="button"
              onClick={() => setActivePage('form')}
            >
              Create Event
            </button>
            <button
              className={`btn ${
                activePage === 'timeline' ? 'btn-primary' : 'btn-secondary'
              }`}
              type="button"
              onClick={() => setActivePage('timeline')}
            >
              Tasks timeline
            </button>
            <button
              className={`btn ${
                activePage === 'discussion' ? 'btn-primary' : 'btn-secondary'
              }`}
              type="button"
              onClick={() => setActivePage('discussion')}
            >
              Discussion
            </button>
            <button
              className={`btn ${
                activePage === 'committee' ? 'btn-primary' : 'btn-secondary'
              }`}
              type="button"
              onClick={() => setActivePage('committee')}
            >
              Committee Orders
            </button>
            <button
              className={`btn ${
                activePage === 'meetingNotice' ? 'btn-primary' : 'btn-secondary'
              }`}
              type="button"
              onClick={() => setActivePage('meetingNotice')}
            >
              Create Meeting Formal
            </button>
            <button
              className={`btn ${
                activePage === 'informalMeeting' ? 'btn-primary' : 'btn-secondary'
              }`}
              type="button"
              onClick={() => setActivePage('informalMeeting')}
            >
              Create informal meeting
            </button>
            <button
              className={`btn ${
                activePage === 'visitMeeting' ? 'btn-primary' : 'btn-secondary'
              }`}
              type="button"
              onClick={() => setActivePage('visitMeeting')}
            >
              Create Visit
            </button>
            <button className="btn btn-theme" type="button" onClick={toggleTheme}>
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
        </header>

        {activePage === 'home' ? (
          <section className="report-layout">
            <header className="app-header">
              <div>
                <p className="eyebrow">Action Selection</p>
                <h1>Choose What You Want To Create</h1>
                <p className="muted">
                  Select an option to open the relevant form.
                </p>
              </div>
            </header>
            <div className="menu-grid">
              <article className="menu-card">
                <h3>Create Event</h3>
                <p className="muted">
                  Open the complete event form for force planning and attachments.
                </p>
                <button className="btn btn-primary" type="button" onClick={() => setActivePage('form')}>
                  Open Event Form
                </button>
              </article>
              <article className="menu-card">
                <h3>Tasks timeline</h3>
                <p className="muted">
                  Add one or more tasks with deadlines, monitoring, and compliance attachments.
                </p>
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={() => setActivePage('timeline')}
                >
                  Open tasks timeline
                </button>
              </article>
              <article className="menu-card">
                <h3>Discussion</h3>
                <p className="muted">
                  Open discussion form with the same fields as tasks timeline.
                </p>
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={() => setActivePage('discussion')}
                >
                  Open Discussion Form
                </button>
              </article>
              <article className="menu-card">
                <h3>Committee</h3>
                <p className="muted">
                  Open committee form with the same fields as tasks timeline.
                </p>
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={() => setActivePage('committee')}
                >
                  Open Committee Form
                </button>
              </article>
              <article className="menu-card">
                <h3>Create Meeting</h3>
                <p className="muted">
                  Open the meeting form for official office letter records.
                </p>
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={() => setActivePage('meetingNotice')}
                >
                  Open Meeting Form
                </button>
              </article>
              <article className="menu-card">
                <h3>Create informal meeting</h3>
                <p className="muted">
                  Open informal meeting form with the same fields.
                </p>
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={() => setActivePage('informalMeeting')}
                >
                  Open informal meeting form
                </button>
              </article>
              <article className="menu-card">
                <h3>Create Visit</h3>
                <p className="muted">
                  Open local visit form with the same fields as informal meeting.
                </p>
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={() => setActivePage('visitMeeting')}
                >
                  Open Visit form
                </button>
              </article>
            </div>
          </section>
        ) : activePage === 'form' ? (
          <>
            <header className="app-header">
              <div>
                <p className="eyebrow">Operational Event Intake</p>
                <h1>Create New Event</h1>
              </div>
              <div className="event-meta">
                <span className="pill">ID: {formData.eventId}</span>
                <span className="pill">3 Required Attachments</span>
              </div>
            </header>

            <form className="form-layout" onSubmit={handleSubmit}>
              <section className="form-section">
                <h3>Basic Information</h3>
                <div className="grid-form">
                  <label className="field">
                    <span>Event ID</span>
                    <input
                      type="text"
                      name="eventId"
                      value={formData.eventId}
                      readOnly
                      className="readonly"
                    />
                  </label>

                  <label className="field">
                    <span>User Type</span>
                    <select
                      name="userType"
                      value={formData.userType}
                      onChange={handleFormChange}
                      required
                    >
                      <option value="">Select user type</option>
                      {userTypeOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field full-width">
                    <span>Event Description</span>
                    <textarea
                      name="eventDescription"
                      value={formData.eventDescription}
                      onChange={handleFormChange}
                      placeholder="Write event description"
                      rows={4}
                      required
                    />
                  </label>
                </div>
              </section>

              <section className="form-section">
                <h3>Classification</h3>
                <div className="grid-form">
                  <label className="field">
                    <span>Event Type</span>
                    <select
                      name="eventType"
                      value={formData.eventType}
                      onChange={handleFormChange}
                      required
                    >
                      <option value="">Select event type</option>
                      {eventTypeOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>

                  {formData.eventType === 'Other' && (
                    <label className="field full-width">
                      <span>Other event type (select)</span>
                      <select
                        name="eventTypeOther"
                        value={formData.eventTypeOther}
                        onChange={handleFormChange}
                        required
                      >
                        <option value="">Select type…</option>
                        {eventTypeOtherPresets.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}

                  <MeetingParticipantField
                    label="Chief guest"
                    hint="Pick VIP / office titles or a group (e.g. All DIG). Resolved list shows everyone covered."
                    value={formData.chiefGuestSelections}
                    onChange={(next) => setFormData((prev) => ({ ...prev, chiefGuestSelections: next }))}
                    nameOptions={CHIEF_GUEST_PARTICIPANT_NAMES}
                    groupOptions={MEETING_PARTICIPANT_GROUPS}
                    required
                    resolvedHeadline="Resolved chief guest(s)"
                    countSingular="name"
                    countPlural="names"
                  />

                  <label className="field full-width">
                    <span>Hosted by</span>
                    <div className="repeatable-group">
                      {formData.hostedByList.map((item, index) => (
                        <div className="repeatable-row" key={`hosted-by-${index}`}>
                          <input
                            type="text"
                            value={item.hostName}
                            onChange={(e) => handleHostedByChange(index, 'hostName', e.target.value)}
                            placeholder="Host name"
                            required
                          />
                          <select
                            value={item.hostedBy}
                            onChange={(e) => handleHostedByChange(index, 'hostedBy', e.target.value)}
                            required
                          >
                            <option value="">Select host</option>
                            {hostedByOptions.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                          <button
                            className="btn btn-secondary btn-inline"
                            type="button"
                            onClick={() => removeHostedByRow(index)}
                            disabled={formData.hostedByList.length === 1}
                          >
                            Remove
                          </button>
                          {item.hostedBy === 'Other' ? (
                            <input
                              type="tel"
                              value={item.hostContactNumber}
                              onChange={(e) =>
                                handleHostedByChange(index, 'hostContactNumber', e.target.value)
                              }
                              placeholder="Host contact number"
                              required
                            />
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </label>
                  <label className="field full-width">
                    <span>Other important participating personalities</span>
                    <div className="repeatable-group">
                      {formData.otherParticipatingPersonalities.map((item, index) => (
                        <div className="repeatable-row" key={`other-personality-${index}`}>
                          <input
                            type="text"
                            value={item}
                            onChange={(e) =>
                              handleOtherParticipatingPersonalityChange(index, e.target.value)
                            }
                            placeholder="Name / designation"
                          />
                          <button
                            className="btn btn-secondary btn-inline"
                            type="button"
                            onClick={() => removeOtherParticipatingPersonality(index)}
                            disabled={formData.otherParticipatingPersonalities.length === 1}
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                      <button
                        className="btn btn-secondary btn-inline-add"
                        type="button"
                        onClick={addOtherParticipatingPersonality}
                      >
                        + Add more
                      </button>
                    </div>
                  </label>

                  <label className="field full-width">
                    <span>Main venue location (search/select)</span>
                    <div className="previous-id-lookup-row">
                      <input
                        type="text"
                        name="mainVenueLocationQuery"
                        value={formData.mainVenueLocationQuery}
                        onChange={handleFormChange}
                        placeholder="Search or type location name"
                        required
                      />
                      <button
                        className="btn btn-secondary"
                        type="button"
                        onClick={lookupMainVenueCoordinates}
                        disabled={mainVenueLookupState.loading}
                      >
                        {mainVenueLookupState.loading ? 'Searching...' : 'Search and select'}
                      </button>
                    </div>
                    {mainVenueLookupState.message ? (
                      <p
                        className={`muted ${
                          mainVenueLookupState.status === 'error' ? 'previous-link-warn' : ''
                        }`}
                      >
                        {mainVenueLookupState.message}
                      </p>
                    ) : null}
                  </label>
                  <div className="field full-width">
                    <span>Map (click to select exact point)</span>
                    <div className="venue-map-wrap">
                      <MapContainer
                        center={mainVenueMapCenter}
                        zoom={mainVenueMapZoom}
                        className="venue-map"
                        scrollWheelZoom
                      >
                        <TileLayer
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <RecenterVenueMap center={mainVenueMapCenter} zoom={mainVenueMapZoom} />
                        <VenueMapEvents onSelect={handleVenueMapSelect} />
                        {selectedVenuePosition ? (
                          <Marker position={selectedVenuePosition} icon={venueMarkerIcon} />
                        ) : null}
                      </MapContainer>
                    </div>
                  </div>
                  <label className="field">
                    <span>Latitude</span>
                    <input
                      type="text"
                      name="mainVenueLatitude"
                      value={formData.mainVenueLatitude}
                      onChange={handleFormChange}
                      placeholder="e.g. 24.8607"
                      required
                    />
                  </label>
                  <label className="field">
                    <span>Longitude</span>
                    <input
                      type="text"
                      name="mainVenueLongitude"
                      value={formData.mainVenueLongitude}
                      onChange={handleFormChange}
                      placeholder="e.g. 67.0011"
                      required
                    />
                  </label>
                  {formData.mainVenueLocationQuery.trim() ? (
                    <div className="field full-width">
                      <span>Map</span>
                      <a
                        className="btn btn-secondary"
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          formData.mainVenueLocationQuery.trim(),
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Search and select on map
                      </a>
                    </div>
                  ) : null}
                </div>
              </section>

              <section className="form-section">
                <h3>Attendance and Timing</h3>
                <div className="grid-form">
                  <label className="field">
                    <span>Number of Chinese Foreigners</span>
                    <input
                      type="number"
                      min="0"
                      name="chineseCount"
                      value={formData.chineseCount}
                      onChange={handleCountChange}
                      required
                    />
                  </label>

                  <label className="field">
                    <span>Number of Other Foreigners</span>
                    <input
                      type="number"
                      min="0"
                      name="otherForeignersCount"
                      value={formData.otherForeignersCount}
                      onChange={handleCountChange}
                      required
                    />
                  </label>
                  <label className="field">
                    <span>Total other Foregners</span>
                    <input type="number" value={totalForeigners} readOnly className="readonly" />
                  </label>
                </div>
              </section>

              <section className="form-section">
                <h3>Event date and time</h3>
                <div className="grid-form">
                  <label className="field">
                    <span>Event start date time</span>
                    <input
                      type="datetime-local"
                      name="eventStartDateTime"
                      value={formData.eventStartDateTime}
                      onChange={handleFormChange}
                      required
                    />
                  </label>
                  <label className="field">
                    <span>Event end date time</span>
                    <input
                      type="datetime-local"
                      name="eventEndDateTime"
                      value={formData.eventEndDateTime}
                      onChange={handleFormChange}
                      required
                    />
                  </label>
                </div>
              </section>

              <section className="form-section">
                <h3>Maximum gathering</h3>
                <div className="grid-form">
                  <label className="field">
                    <span>Start Date and Time</span>
                    <input
                      type="datetime-local"
                      name="startDateTime"
                      value={formData.startDateTime}
                      onChange={handleFormChange}
                      required
                    />
                  </label>

                  <label className="field">
                    <span>End Date and Time</span>
                    <input
                      type="datetime-local"
                      name="endDateTime"
                      value={formData.endDateTime}
                      onChange={handleFormChange}
                      required
                    />
                  </label>
                  <label className="field">
                    <span>Maximum expected participant</span>
                    <input
                      type="number"
                      min="0"
                      name="maximumExpectedParticipantsAtOneTime"
                      value={formData.maximumExpectedParticipantsAtOneTime}
                      onChange={handleCountChange}
                      required
                    />
                  </label>
                </div>
              </section>

              <section className="form-section">
                <h3>Force deployment</h3>
                <div className="deployment-layout deployment-three-blocks">
                  <article className="deployment-card force-block planned-block">
                    <h4>Force Required</h4>
                    <p className="muted">
                      Fill section A, B, and C separately. Add all request letters where available.
                    </p>
                    <div className="grid-form">
                      <p className="field full-width section-split-heading">
                        <strong>{`A) Resources of ${districtLabel}`}</strong>
                      </p>
                      <label className="field">
                        <span>{`Resources of ${districtLabel} - Force`}</span>
                        <input
                          type="number"
                          min="0"
                          name="districtResourceForceCount"
                          value={formData.districtResourceForceCount}
                          onChange={handleCountChange}
                          required
                        />
                      </label>
                      <label className="field">
                        <span>{`Resources of ${districtLabel} - Transport`}</span>
                        <input
                          type="number"
                          min="0"
                          name="districtResourceTransportCount"
                          value={formData.districtResourceTransportCount}
                          onChange={handleCountChange}
                          required
                        />
                      </label>

                      <label className="field full-width">
                        <span>Attached Draft Security order</span>
                        <div className="repeatable-group">
                          {formData.districtResourceLetters.map((file, index) => (
                            <div className="repeatable-row" key={`district-letter-${index}`}>
                              <input
                                type="file"
                                onChange={(e) =>
                                  handleResourceLetterFileChange('districtResourceLetters', index, e)
                                }
                                required={index === 0}
                              />
                              <button
                                className="btn btn-secondary btn-inline"
                                type="button"
                                onClick={() => removeResourceLetterRow('districtResourceLetters', index)}
                                disabled={formData.districtResourceLetters.length === 1}
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                          <button
                            className="btn btn-secondary btn-inline-add"
                            type="button"
                            onClick={() => addResourceLetterRow('districtResourceLetters')}
                          >
                            + Add letter
                          </button>
                        </div>
                      </label>

                      <p className="field full-width section-split-heading">
                        <strong>B) Additional Resources of Range / Zone / KPO</strong>
                      </p>
                      <label className="field">
                        <span>Additional Resources of Range/Zone/KPO - Force</span>
                        <input
                          type="number"
                          min="0"
                          name="rangeResourceForceCount"
                          value={formData.rangeResourceForceCount}
                          onChange={handleCountChange}
                          required
                        />
                      </label>
                      <label className="field">
                        <span>Additional Resources of Range/Zone/KPO - Transport</span>
                        <input
                          type="number"
                          min="0"
                          name="rangeResourceTransportCount"
                          value={formData.rangeResourceTransportCount}
                          onChange={handleCountChange}
                          required
                        />
                      </label>

                      <label className="field full-width">
                        <span>Attach Request Letter(s) - Range/Zone/KPO</span>
                        <div className="repeatable-group">
                          {formData.rangeResourceLetters.map((file, index) => (
                            <div className="repeatable-row" key={`range-letter-${index}`}>
                              <input
                                type="file"
                                onChange={(e) =>
                                  handleResourceLetterFileChange('rangeResourceLetters', index, e)
                                }
                                required={index === 0}
                              />
                              <button
                                className="btn btn-secondary btn-inline"
                                type="button"
                                onClick={() => removeResourceLetterRow('rangeResourceLetters', index)}
                                disabled={formData.rangeResourceLetters.length === 1}
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                          <button
                            className="btn btn-secondary btn-inline-add"
                            type="button"
                            onClick={() => addResourceLetterRow('rangeResourceLetters')}
                          >
                            + Add letter
                          </button>
                        </div>
                      </label>

                      <p className="field full-width section-split-heading">
                        <strong>C) Additional Resources from CPO</strong>
                      </p>
                      <label className="field">
                        <span>Additional Resources from CPO - Force</span>
                        <input
                          type="number"
                          min="0"
                          name="cpoResourceForceCount"
                          value={formData.cpoResourceForceCount}
                          onChange={handleCountChange}
                          required
                        />
                      </label>
                      <label className="field">
                        <span>Additional Resources from CPO - Transport</span>
                        <input
                          type="number"
                          min="0"
                          name="cpoResourceTransportCount"
                          value={formData.cpoResourceTransportCount}
                          onChange={handleCountChange}
                          required
                        />
                      </label>
                      <label className="field">
                        <span>Additional Resources from CPO - Funds</span>
                        <input
                          type="number"
                          min="0"
                          name="cpoResourceFundsCount"
                          value={formData.cpoResourceFundsCount}
                          onChange={handleCountChange}
                          required
                        />
                      </label>

                      <label className="field full-width">
                        <span>Attach Request Letter(s) - CPO</span>
                        <div className="repeatable-group">
                          {formData.cpoResourceLetters.map((file, index) => (
                            <div className="repeatable-row" key={`cpo-letter-${index}`}>
                              <input
                                type="file"
                                onChange={(e) =>
                                  handleResourceLetterFileChange('cpoResourceLetters', index, e)
                                }
                                required={index === 0}
                              />
                              <button
                                className="btn btn-secondary btn-inline"
                                type="button"
                                onClick={() => removeResourceLetterRow('cpoResourceLetters', index)}
                                disabled={formData.cpoResourceLetters.length === 1}
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                          <button
                            className="btn btn-secondary btn-inline-add"
                            type="button"
                            onClick={() => addResourceLetterRow('cpoResourceLetters')}
                          >
                            + Add letter
                          </button>
                        </div>
                      </label>
                    </div>
                    <div className="deployment-total deployment-total-planned deployment-total-in-card">
                      <span>Total Force</span>
                      <strong>{totalRequiredForce}</strong>
                    </div>
                    <div className="deployment-total deployment-total-planned deployment-total-in-card">
                      <span>Total Transport</span>
                      <strong>{totalRequiredTransport}</strong>
                    </div>
                    <div className="deployment-total deployment-total-planned deployment-total-in-card">
                      <span>Total Fund</span>
                      <strong>{totalRequiredFund}</strong>
                    </div>
                  </article>

                  <article className="deployment-card force-block deployed-block">
                    <h4>Force deployed</h4>
                    <p className="muted">Fill section A, B, and C for deployed resources.</p>
                    <div className="grid-form">
                      <p className="field full-width section-split-heading">
                        <strong>{`A) Resources of ${districtLabel}`}</strong>
                      </p>
                      <label className="field">
                        <span>{`Resources of ${districtLabel} - Force`}</span>
                        <input
                          type="number"
                          min="0"
                          name="districtDeployedForceCount"
                          value={formData.districtDeployedForceCount}
                          onChange={handleCountChange}
                          required
                        />
                      </label>
                      <label className="field">
                        <span>{`Resources of ${districtLabel} - Transport`}</span>
                        <input
                          type="number"
                          min="0"
                          name="districtDeployedTransportCount"
                          value={formData.districtDeployedTransportCount}
                          onChange={handleCountChange}
                          required
                        />
                      </label>
                      <label className="field full-width">
                        <span>{`${districtLabel} Order`}</span>
                        <div className="repeatable-group">
                          {formData.districtDeployedLetters.map((file, index) => (
                            <div className="repeatable-row" key={`district-deployed-letter-${index}`}>
                              <input
                                type="file"
                                onChange={(e) =>
                                  handleResourceLetterFileChange('districtDeployedLetters', index, e)
                                }
                                required={index === 0}
                              />
                              <button
                                className="btn btn-secondary btn-inline"
                                type="button"
                                onClick={() => removeResourceLetterRow('districtDeployedLetters', index)}
                                disabled={formData.districtDeployedLetters.length === 1}
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                          <button
                            className="btn btn-secondary btn-inline-add"
                            type="button"
                            onClick={() => addResourceLetterRow('districtDeployedLetters')}
                          >
                            + Add letter
                          </button>
                        </div>
                      </label>
                      <p className="field full-width section-split-heading">
                        <strong>B) Additional Resources Provided By Range / Zone / KPO</strong>
                      </p>
                      <label className="field">
                        <span>Additional Resources Provided By Range/Zone - Force</span>
                        <input
                          type="number"
                          min="0"
                          name="rangeZoneDeployedForceCount"
                          value={formData.rangeZoneDeployedForceCount}
                          onChange={handleCountChange}
                          required
                        />
                      </label>
                      <label className="field">
                        <span>Additional Resources Provided By Range/Zone/KPO - Transport</span>
                        <input
                          type="number"
                          min="0"
                          name="rangeZoneDeployedTransportCount"
                          value={formData.rangeZoneDeployedTransportCount}
                          onChange={handleCountChange}
                          required
                        />
                      </label>
                      <label className="field full-width">
                        <span>Force Provision letters</span>
                        <div className="repeatable-group">
                          {formData.rangeZoneDeployedLetters.map((file, index) => (
                            <div className="repeatable-row" key={`range-deployed-letter-${index}`}>
                              <input
                                type="file"
                                onChange={(e) =>
                                  handleResourceLetterFileChange('rangeZoneDeployedLetters', index, e)
                                }
                                required={index === 0}
                              />
                              <button
                                className="btn btn-secondary btn-inline"
                                type="button"
                                onClick={() => removeResourceLetterRow('rangeZoneDeployedLetters', index)}
                                disabled={formData.rangeZoneDeployedLetters.length === 1}
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                          <button
                            className="btn btn-secondary btn-inline-add"
                            type="button"
                            onClick={() => addResourceLetterRow('rangeZoneDeployedLetters')}
                          >
                            + Add letter
                          </button>
                        </div>
                      </label>
                      <p className="field full-width section-split-heading">
                        <strong>C) Additional Resources Provided By CPO</strong>
                      </p>
                      <label className="field">
                        <span>Additional Resources Provided By CPO - Force</span>
                        <input
                          type="number"
                          min="0"
                          name="cpoDeployedForceCount"
                          value={formData.cpoDeployedForceCount}
                          onChange={handleCountChange}
                          required
                        />
                      </label>
                      <label className="field">
                        <span>Additional Resources Provided By CPO - Transport</span>
                        <input
                          type="number"
                          min="0"
                          name="cpoDeployedTransportCount"
                          value={formData.cpoDeployedTransportCount}
                          onChange={handleCountChange}
                          required
                        />
                      </label>
                      <label className="field">
                        <span>Additional Resources Provided By CPO - Fund</span>
                        <input
                          type="number"
                          min="0"
                          name="cpoDeployedFundsCount"
                          value={formData.cpoDeployedFundsCount}
                          onChange={handleCountChange}
                          required
                        />
                      </label>
                      <label className="field full-width">
                        <span>Force Provision letters</span>
                        <div className="repeatable-group">
                          {formData.cpoDeployedLetters.map((file, index) => (
                            <div className="repeatable-row" key={`cpo-deployed-letter-${index}`}>
                              <input
                                type="file"
                                onChange={(e) =>
                                  handleResourceLetterFileChange('cpoDeployedLetters', index, e)
                                }
                                required={index === 0}
                              />
                              <button
                                className="btn btn-secondary btn-inline"
                                type="button"
                                onClick={() => removeResourceLetterRow('cpoDeployedLetters', index)}
                                disabled={formData.cpoDeployedLetters.length === 1}
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                          <button
                            className="btn btn-secondary btn-inline-add"
                            type="button"
                            onClick={() => addResourceLetterRow('cpoDeployedLetters')}
                          >
                            + Add letter
                          </button>
                        </div>
                      </label>
                    </div>
                    <div className="deployment-total deployment-total-deployed deployment-total-in-card">
                      <span>Total Force</span>
                      <strong>{totalDeployedForce}</strong>
                    </div>
                    <div className="deployment-total deployment-total-deployed deployment-total-in-card">
                      <span>Total Transport</span>
                      <strong>{totalDeployedTransport}</strong>
                    </div>
                    <div className="deployment-total deployment-total-deployed deployment-total-in-card">
                      <span>Total Fund</span>
                      <strong>{totalDeployedFund}</strong>
                    </div>
                  </article>

                  <div
                    className={`deployment-total deployment-total-diff deployment-total-third-block ${
                      forceDeploymentBalanced
                        ? 'deployment-total-balanced'
                        : 'deployment-total-mismatch'
                    }`}
                  >
                    <span>Difference (force deployed − force required)</span>
                    <strong>{forceDeploymentDifference}</strong>
                  </div>
                  <div
                    className={`deployment-total deployment-total-diff deployment-total-third-block ${
                      transportDeploymentBalanced
                        ? 'deployment-total-balanced'
                        : 'deployment-total-mismatch'
                    }`}
                  >
                    <span>Difference (transport deployed − transport required)</span>
                    <strong>{transportDeploymentDifference}</strong>
                  </div>
                  <div
                    className={`deployment-total deployment-total-diff deployment-total-third-block ${
                      fundDeploymentBalanced
                        ? 'deployment-total-balanced'
                        : 'deployment-total-mismatch'
                    }`}
                  >
                    <span>Difference (funds Provided − funds required)</span>
                    <strong>{fundDeploymentDifference}</strong>
                  </div>
                </div>
              </section>

              <section className="form-section">
                <h3>Required Attachments</h3>
                <div className="grid-form">
                  <label className="field full-width file-field">
                    <span>Special Branch Security Plan</span>
                    <input
                      type="file"
                      name="specialBranchSecurityPlanAttachment"
                      onChange={handleFileChange}
                      required
                    />
                  </label>
                  <label className="field full-width file-field">
                    <span>Previous Secuirty Plan (if any)</span>
                    <input
                      type="file"
                      name="previousSecurityPlanAttachment"
                      onChange={handleFileChange}
                    />
                  </label>
                  <label className="field full-width file-field">
                    <span>Presentation</span>
                    <input
                      type="file"
                      name="presentationAttachment"
                      onChange={handleFileChange}
                      required
                    />
                  </label>
                  <label className="field full-width file-field">
                    <span>Other attachment</span>
                    <input
                      type="file"
                      name="otherAttachment"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>
              </section>

              <section className="form-section">
                <h3>Remarks</h3>
                <div className="grid-form">
                  <label className="field full-width">
                    <span>Remarks by DIG Range/Zone</span>
                    <textarea
                      name="remarksByDigRangeZone"
                      value={formData.remarksByDigRangeZone}
                      onChange={handleFormChange}
                      placeholder="Write remarks"
                      rows={3}
                    />
                  </label>
                  <label className="field full-width">
                    <span>Remarks by Add.IG Karachi/ Add.IG OPS</span>
                    <textarea
                      name="remarksByAddIgKarachiAddIgOps"
                      value={formData.remarksByAddIgKarachiAddIgOps}
                      onChange={handleFormChange}
                      placeholder="Write remarks"
                      rows={3}
                    />
                  </label>
                  <label className="field full-width">
                    <span>Remarks by AIG operations</span>
                    <textarea
                      name="remarksByAigOperations"
                      value={formData.remarksByAigOperations}
                      onChange={handleFormChange}
                      placeholder="Write remarks"
                      rows={3}
                    />
                  </label>
                  <label className="field full-width">
                    <span>Reamrks by IG</span>
                    <textarea
                      name="remarksByIg"
                      value={formData.remarksByIg}
                      onChange={handleFormChange}
                      placeholder="Write remarks"
                      rows={3}
                    />
                  </label>
                </div>
              </section>

              <footer className="form-footer">
                <div className="actions">
                  <button className="btn btn-primary" type="submit">
                    Submit Event
                  </button>
                  <button className="btn btn-secondary" type="button" onClick={resetForm}>
                    Reset Form
                  </button>
                </div>
              </footer>
            </form>

            {submittedData && (
              <section className="submitted">
                <h2>Submitted Data Preview</h2>
                <pre>{JSON.stringify(submittedData, null, 2)}</pre>
              </section>
            )}
          </>
        ) : activePage === 'timeline' ? (
          <section className="report-layout">
            <header className="app-header">
              <div>
                <p className="eyebrow">Tasks timeline</p>
                <h1>Tasks timeline</h1>
                <p className="muted">
                  Multiple task rows: deadline, start date and time, monitoring, status, and
                  documents.
                </p>
              </div>
            </header>

            <form className="form-layout" onSubmit={handleTasksTimelineSubmit}>
              {tasksTimelineData.tasks.map((task, taskIndex) => (
                <section className="form-section task-timeline-card" key={task.taskId}>
                  <div className="task-timeline-card-head">
                    <h3>Discussion</h3>
                    <div className="task-timeline-card-meta">
                      <span className="pill">ID: {task.taskId}</span>
                      <button
                        className="btn btn-secondary"
                        type="button"
                        onClick={() => removeTasksTimelineTask(taskIndex)}
                        disabled={tasksTimelineData.tasks.length === 1}
                      >
                        Remove task
                      </button>
                    </div>
                  </div>
                  <div className="grid-form">
                    <label className="field full-width">
                      <span>Details</span>
                      <textarea
                        name="description"
                        value={task.description}
                        onChange={(e) => handleTasksTimelineTaskChange(taskIndex, e)}
                        placeholder="Describe this timeline task"
                        rows={4}
                        required
                      />
                    </label>
                    <label className="field">
                      <span>Deadline</span>
                      <input
                        type="date"
                        name="deadline"
                        value={task.deadline}
                        onChange={(e) => handleTasksTimelineTaskChange(taskIndex, e)}
                        required
                      />
                    </label>
                    <label className="field">
                      <span>Start date and time</span>
                      <input
                        type="datetime-local"
                        name="startDateTime"
                        value={task.startDateTime}
                        onChange={(e) => handleTasksTimelineTaskChange(taskIndex, e)}
                        required
                      />
                    </label>
                    <label className="field full-width file-field">
                      <span>Referral document</span>
                      <input
                        type="file"
                        name="referralDocument"
                        onChange={(e) =>
                          handleTasksTimelineTaskFileChange(taskIndex, 'referralDocument', e)
                        }
                        required
                      />
                    </label>
                    <label className="field full-width file-field">
                      <span>Attach compliance reports</span>
                      <input
                        type="file"
                        name="complianceReports"
                        onChange={(e) =>
                          handleTasksTimelineTaskFileChange(taskIndex, 'complianceReports', e)
                        }
                        required
                      />
                    </label>
                    <MeetingParticipantField
                      label="Task Assign to/To be discussed with / Committee Composition"
                      hint="Select one officer."
                      value={task.taskAssignedTo}
                      onChange={(next) =>
                        setTasksTimelineParticipantField(taskIndex, 'taskAssignedTo', next)
                      }
                      singleSelection
                      namesOnly
                    />
                    <MeetingParticipantField
                      label="Timeline monitor by"
                      hint="Select one officer responsible for monitoring this task."
                      value={task.timelineMonitoredBy}
                      onChange={(next) => setTasksTimelineMonitorField(taskIndex, next)}
                      singleSelection
                      namesOnly
                    />
                    <label className="field full-width">
                      <span>Remarks by monitor</span>
                      <select
                        name="monitorRemarksStatus"
                        value={task.monitorRemarksStatus}
                        onChange={(e) => handleTasksTimelineTaskChange(taskIndex, e)}
                        required
                      >
                        <option value="">Select status…</option>
                        {timelineMonitorRemarksOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field checkbox-field full-width">
                      <span className="checkbox-label-row">
                        <input
                          type="checkbox"
                          name="acceptedByIGP"
                          checked={task.acceptedByIGP}
                          onChange={(e) => handleTasksTimelineTaskChange(taskIndex, e)}
                        />
                        <span>Accepted by IGP/Discussed/Committee dissolved</span>
                      </span>
                    </label>
                  </div>
                </section>
              ))}

              <div className="task-timeline-add-wrap">
                <button className="btn btn-secondary" type="button" onClick={addTasksTimelineTask}>
                  + Add another timeline task
                </button>
              </div>

              <footer className="form-footer">
                <div className="form-footer-stats">
                  <div className="stats-box">
                    <span>Tasks timeline ID</span>
                    <strong>{tasksTimelineData.tasksTimelineId}</strong>
                  </div>
                  <div className="stats-box">
                    <span>Tasks</span>
                    <strong>{tasksTimelineData.tasks.length}</strong>
                  </div>
                </div>
                <div className="actions">
                  <button className="btn btn-primary" type="submit">
                    Submit tasks timeline
                  </button>
                  <button className="btn btn-secondary" type="button" onClick={archiveTasksTimeline}>
                    Archive
                  </button>
                  <button className="btn btn-secondary" type="button" onClick={resetTasksTimelineForm}>
                    Reset form
                  </button>
                </div>
              </footer>
            </form>

            {submittedTasksTimelineData && (
              <section className="submitted">
                <h2>Submitted tasks timeline preview</h2>
                <pre>{JSON.stringify(submittedTasksTimelineData, null, 2)}</pre>
              </section>
            )}
          </section>
        ) : activePage === 'committee' ? (
          <section className="report-layout">
            <header className="app-header">
              <div>
                <p className="eyebrow">Committee Orders</p>
                <h1>Committee Orders</h1>
              </div>
            </header>

            <form className="form-layout" onSubmit={handleCommitteeSubmit}>
              {committeeData.tasks.map((task, taskIndex) => (
                <section className="form-section task-timeline-card" key={task.taskId}>
                  <div className="task-timeline-card-head">
                    <h3>Terms Of Reference</h3>
                    <div className="task-timeline-card-meta">
                      <span className="pill">ID: {task.taskId}</span>
                      <button
                        className="btn btn-secondary"
                        type="button"
                        onClick={() => removeCommitteeTask(taskIndex)}
                        disabled={committeeData.tasks.length === 1}
                      >
                        Remove Committee
                      </button>
                    </div>
                  </div>
                  <div className="grid-form">
                    <label className="field full-width">
                      <textarea
                        name="description"
                        value={task.description}
                        onChange={(e) => handleCommitteeTaskChange(taskIndex, e)}
                        placeholder="Describe this timeline task"
                        rows={4}
                        required
                      />
                    </label>
                    <label className="field">
                      <span>Report Submission date</span>
                      <input
                        type="date"
                        name="deadline"
                        value={task.deadline}
                        onChange={(e) => handleCommitteeTaskChange(taskIndex, e)}
                        required
                      />
                    </label>
                    <label className="field">
                      <span>Order date</span>
                      <input
                        type="datetime-local"
                        name="startDateTime"
                        value={task.startDateTime}
                        onChange={(e) => handleCommitteeTaskChange(taskIndex, e)}
                        required
                      />
                    </label>
                    <label className="field full-width file-field">
                      <span>Referral document</span>
                      <input
                        type="file"
                        name="referralDocument"
                        onChange={(e) =>
                          handleCommitteeTaskFileChange(taskIndex, 'referralDocument', e)
                        }
                        required
                      />
                    </label>
                    <label className="field full-width file-field">
                      <span>Attach Committee Report</span>
                      <input
                        type="file"
                        name="complianceReports"
                        onChange={(e) =>
                          handleCommitteeTaskFileChange(taskIndex, 'complianceReports', e)
                        }
                        required
                      />
                    </label>
                    <MeetingParticipantField
                      label="Chairman"
                      value={task.chairman}
                      onChange={(next) =>
                        setCommitteeParticipantField(taskIndex, 'chairman', next)
                      }
                      singleSelection
                      namesOnly
                      hideResolvedCount
                    />
                    <MeetingParticipantField
                      label="Secretary"
                      value={task.secretary}
                      onChange={(next) => setCommitteeParticipantField(taskIndex, 'secretary', next)}
                      singleSelection
                      namesOnly
                      hideResolvedCount
                    />
                    <MeetingParticipantField
                      label="Members"
                      value={task.members}
                      onChange={(next) => setCommitteeParticipantField(taskIndex, 'members', next)}
                      namesOnly
                      hideResolvedCount
                    />
                    <MeetingParticipantField
                      label="To Be monitered by"
                      value={task.timelineMonitoredBy}
                      onChange={(next) => setCommitteeMonitorField(taskIndex, next)}
                      singleSelection
                      namesOnly
                      hideResolvedCount
                    />
                    <label className="field full-width">
                      <span>Remarks by monitor</span>
                      <select
                        name="monitorRemarksStatus"
                        value={task.monitorRemarksStatus}
                        onChange={(e) => handleCommitteeTaskChange(taskIndex, e)}
                        required
                      >
                        <option value="">Select status…</option>
                        {timelineMonitorRemarksOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field checkbox-field full-width">
                      <span className="checkbox-label-row">
                        <input
                          type="checkbox"
                          name="acceptedByIGP"
                          checked={task.acceptedByIGP}
                          onChange={(e) => handleCommitteeTaskChange(taskIndex, e)}
                        />
                        <span>Committee Report Submitted</span>
                      </span>
                    </label>
                  </div>
                </section>
              ))}

              <footer className="form-footer">
                <div className="task-timeline-add-wrap">
                  <button className="btn btn-secondary" type="button" onClick={addCommitteeTask}>
                    Add another committee order
                  </button>
                </div>
                <div className="form-footer-stats">
                  <div className="stats-box">
                    <span>Committee ID</span>
                    <strong>{committeeData.committeeId}</strong>
                  </div>
                  <div className="stats-box">
                    <span>Tasks</span>
                    <strong>{committeeData.tasks.length}</strong>
                  </div>
                </div>
                <div className="actions">
                  <label className="field file-field">
                    <span>Attach Committee Report</span>
                    <input
                      id="committeeReportAttachment"
                      type="file"
                      onChange={(e) => handleCommitteeFormFileChange('committeeReportAttachment', e)}
                    />
                  </label>
                  <label className="field file-field">
                    <span>Attach signed committee order</span>
                    <input
                      id="signedCommitteeOrderAttachment"
                      type="file"
                      onChange={(e) =>
                        handleCommitteeFormFileChange('signedCommitteeOrderAttachment', e)
                      }
                    />
                  </label>
                </div>
                <div className="actions">
                  <button className="btn btn-primary" type="submit">
                    Save committee order
                  </button>
                  <button className="btn btn-secondary" type="button" onClick={resetCommitteeForm}>
                    Reset form
                  </button>
                  <button
                    className="btn btn-secondary"
                    type="button"
                    onClick={exportCommitteeOrderToWord}
                  >
                    Export Committee order draft to MS Word
                  </button>
                </div>
              </footer>
            </form>

            {submittedCommitteeData && (
              <section className="submitted">
                <h2>Submitted Committee preview</h2>
                <pre>{JSON.stringify(submittedCommitteeData, null, 2)}</pre>
              </section>
            )}
          </section>
        ) : activePage === 'discussion' ? (
          <section className="report-layout">
            <header className="app-header">
              <div>
                <p className="eyebrow">Discussion</p>
                <h1>Discussion</h1>
              </div>
            </header>

            <form className="form-layout" onSubmit={handleDiscussionSubmit}>
              {discussionData.tasks.map((task, taskIndex) => (
                <section className="form-section task-timeline-card" key={task.taskId}>
                  <div className="task-timeline-card-head">
                    <h3>Discussion</h3>
                    <div className="task-timeline-card-meta">
                      <span className="pill">ID: {task.taskId}</span>
                      <button
                        className="btn btn-secondary"
                        type="button"
                        onClick={() => removeDiscussionTask(taskIndex)}
                        disabled={discussionData.tasks.length === 1}
                      >
                        Remove Discussion
                      </button>
                    </div>
                  </div>
                  <div className="grid-form">
                    <label className="field full-width">
                      <span>Details</span>
                      <textarea
                        name="description"
                        value={task.description}
                        onChange={(e) => handleDiscussionTaskChange(taskIndex, e)}
                        placeholder="Describe this timeline task"
                        rows={4}
                        required
                      />
                    </label>
                    <label className="field">
                      <span>Suggested Datetime</span>
                      <input
                        type="datetime-local"
                        name="deadline"
                        value={task.deadline}
                        onChange={(e) => handleDiscussionTaskChange(taskIndex, e)}
                        required
                      />
                    </label>
                    <label className="field">
                      <span>Endorscment DateTime</span>
                      <input
                        type="datetime-local"
                        name="startDateTime"
                        value={task.startDateTime}
                        onChange={(e) => handleDiscussionTaskChange(taskIndex, e)}
                        required
                      />
                    </label>
                    <label className="field full-width file-field">
                      <span>Document to discuss</span>
                      <input
                        type="file"
                        name="referralDocument"
                        onChange={(e) =>
                          handleDiscussionTaskFileChange(taskIndex, 'referralDocument', e)
                        }
                        required
                      />
                    </label>
                    <label className="field full-width file-field">
                      <span>Attach compliance reports</span>
                      <input
                        type="file"
                        name="complianceReports"
                        onChange={(e) =>
                          handleDiscussionTaskFileChange(taskIndex, 'complianceReports', e)
                        }
                        required
                      />
                    </label>
                    <MeetingParticipantField
                      label="To be Disccused with"
                      hint="Select officer."
                      value={task.taskAssignedTo}
                      onChange={(next) =>
                        setDiscussionParticipantField(taskIndex, 'taskAssignedTo', next)
                      }
                      singleSelection
                      namesOnly
                      hideResolvedCount
                    />
                    <MeetingParticipantField
                      label="To Be monitored by"
                      hint="Select one officer responsible for monitoring this task."
                      value={task.timelineMonitoredBy}
                      onChange={(next) => setDiscussionMonitorField(taskIndex, next)}
                      singleSelection
                      namesOnly
                      hideResolvedCount
                    />
                    <label className="field full-width">
                      <span>Remarks by monitor</span>
                      <select
                        name="monitorRemarksStatus"
                        value={task.monitorRemarksStatus}
                        onChange={(e) => handleDiscussionTaskChange(taskIndex, e)}
                        required
                      >
                        <option value="">Select status…</option>
                        {timelineMonitorRemarksOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      <span>Discussed Datetime</span>
                      <input
                        type="datetime-local"
                        name="discussedDateTime"
                        value={task.discussedDateTime ?? ''}
                        onChange={(e) => handleDiscussionTaskChange(taskIndex, e)}
                      />
                    </label>
                    <label className="field checkbox-field full-width">
                      <span className="checkbox-label-row">
                        <input
                          type="checkbox"
                          name="acceptedByIGP"
                          checked={task.acceptedByIGP}
                          onChange={(e) => handleDiscussionTaskChange(taskIndex, e)}
                        />
                        <span>Discussed</span>
                      </span>
                    </label>
                  </div>
                </section>
              ))}

              <div className="task-timeline-add-wrap">
                <button className="btn btn-secondary" type="button" onClick={addDiscussionTask}>
                  + Add another discussion task
                </button>
              </div>

              <footer className="form-footer">
                <div className="form-footer-stats">
                  <div className="stats-box">
                    <span>Discussion ID</span>
                    <strong>{discussionData.discussionId}</strong>
                  </div>
                  <div className="stats-box">
                    <span>Tasks</span>
                    <strong>{discussionData.tasks.length}</strong>
                  </div>
                </div>
                <div className="actions">
                  <button className="btn btn-primary" type="submit">
                    Submit discussion
                  </button>
                  <button className="btn btn-secondary" type="button" onClick={resetDiscussionForm}>
                    Reset form
                  </button>
                </div>
              </footer>
            </form>

            {submittedDiscussionData && (
              <section className="submitted">
                <h2>Submitted discussion preview</h2>
                <pre>{JSON.stringify(submittedDiscussionData, null, 2)}</pre>
              </section>
            )}
          </section>
        ) : activePage === 'meetingNotice' ||
          activePage === 'informalMeeting' ||
          activePage === 'visitMeeting' ? (
          <section className="report-layout">
            <header className="app-header">
              <div>
                <p className="eyebrow">Meeting</p>
                <h1>
                  {activePage === 'meetingNotice'
                    ? 'Create Meeting Formal'
                    : activePage === 'informalMeeting'
                      ? 'Create informal meeting'
                      : 'Create Visit'}
                </h1>
              </div>
            </header>

            <form className="form-layout" onSubmit={handleMeetingNoticeSubmit}>
              <section className="form-section">
                <div className="grid-form">
                  <label className="field">
                    <span>Meeting Id</span>
                    <input
                      type="text"
                      name="meetingNoticeId"
                      value={meetingNoticeData.meetingNoticeId}
                      readOnly
                      className="readonly"
                    />
                  </label>
                  {activePage === 'informalMeeting' || activePage === 'visitMeeting' ? (
                    <label className="field file-field">
                      <span>Attach meeting intimation letter</span>
                      <input
                        type="file"
                        name="informalLetterAttachment"
                        onChange={handleMeetingNoticeFileChange}
                      />
                    </label>
                  ) : null}
                  {activePage === 'meetingNotice' ? (
                    <label className="field">
                      <span>In house or External</span>
                      <select
                        name="meetingType"
                        value={meetingNoticeData.meetingType}
                        onChange={handleMeetingNoticeChange}
                        required
                      >
                        <option value="Inhouse">In house</option>
                        <option value="External">External</option>
                      </select>
                    </label>
                  ) : null}
                </div>
              </section>

              {activePage === 'meetingNotice' ? (
                <section className="form-section">
                  <h3>Meeting References</h3>
                  <div className="grid-form">
                  <label className="field full-width">
                    <span>Last meeting</span>
                    <select
                      name="lastMeetingInSystem"
                      value={meetingNoticeData.lastMeetingInSystem}
                      onChange={handleMeetingNoticeChange}
                    >
                      <option value="yes">In our system</option>
                      <option value="no">Not in our system</option>
                    </select>
                  </label>
                  {meetingNoticeData.lastMeetingInSystem === 'yes' ? (
                    <>
                      <label className="field">
                        <span>Event ID</span>
                        <input
                          type="text"
                          name="lastMeetingEventId"
                          value={meetingNoticeData.lastMeetingEventId}
                          onChange={handleMeetingNoticeChange}
                          placeholder="e.g. EVT-ID-…"
                          autoComplete="off"
                        />
                      </label>
                      <label className="field">
                        <span>Task Timeline ID</span>
                        <input
                          type="text"
                          name="lastMeetingTaskTimelineId"
                          value={meetingNoticeData.lastMeetingTaskTimelineId}
                          onChange={handleMeetingNoticeChange}
                          placeholder="e.g. TL-ID-…"
                          autoComplete="off"
                        />
                      </label>
                      <label className="field">
                        <span>Discussion ID</span>
                        <input
                          type="text"
                          name="lastMeetingDiscussionId"
                          value={meetingNoticeData.lastMeetingDiscussionId}
                          onChange={handleMeetingNoticeChange}
                          placeholder="e.g. DS-ID-…"
                          autoComplete="off"
                        />
                      </label>
                      <label className="field">
                        <span>Committee order ID</span>
                        <input
                          type="text"
                          name="lastMeetingCommitteeOrderId"
                          value={meetingNoticeData.lastMeetingCommitteeOrderId}
                          onChange={handleMeetingNoticeChange}
                          placeholder="e.g. CM-ID-…"
                          autoComplete="off"
                        />
                      </label>
                    </>
                  ) : (
                    <>
                      <label className="field full-width">
                        <span>Details of last meeting</span>
                        <textarea
                          name="lastMeetingExternalDetails"
                          value={meetingNoticeData.lastMeetingExternalDetails}
                          onChange={handleMeetingNoticeChange}
                          placeholder="Describe the prior meeting when it is not recorded in this system."
                          rows={4}
                        />
                      </label>
                      <label className="field full-width file-field">
                        <span>Attach Minutes of last meeting</span>
                        <input
                          type="file"
                          name="lastMeetingExternalAttachment"
                          onChange={handleMeetingNoticeFileChange}
                        />
                      </label>
                    </>
                  )}
                  <label className="field full-width file-field">
                    <span>Attached intimation letter</span>
                    <input
                      type="file"
                      name="lastMeetingIntimationLetter"
                      onChange={handleMeetingNoticeFileChange}
                    />
                  </label>
                  </div>
                </section>
              ) : null}

              <section className="form-section">
                <h3>Details</h3>
                <div className="grid-form">
                  <label className="field full-width">
                    <span>Subject</span>
                    <input
                      type="text"
                      name="subject"
                      value={meetingNoticeData.subject}
                      onChange={handleMeetingNoticeChange}
                      placeholder="Meeting regarding ..."
                      required
                    />
                  </label>
                  <label className="field full-width">
                    <span>Description</span>
                    <textarea
                      name="noticeDescription"
                      value={meetingNoticeData.noticeDescription}
                      onChange={handleMeetingNoticeChange}
                      placeholder="Write official notice text"
                      rows={3}
                      required
                    />
                  </label>
                </div>
              </section>

              <section className="form-section">
                <h3>Schedule</h3>
                <div className="grid-form">
                  <label className="field">
                    <span>Date</span>
                    <input
                      type="date"
                      name="meetingDate"
                      value={meetingNoticeData.meetingDate}
                      onChange={handleMeetingNoticeChange}
                      required
                    />
                  </label>
                  <label className="field">
                    <span>Time</span>
                    <input
                      type="time"
                      name="meetingTime"
                      value={meetingNoticeData.meetingTime}
                      onChange={handleMeetingNoticeChange}
                      required
                    />
                  </label>
                  <label className="field">
                    <span>Location</span>
                    <input
                      type="text"
                      name="meetingLocation"
                      value={meetingNoticeData.meetingLocation}
                      onChange={handleMeetingNoticeChange}
                      placeholder="Meeting location"
                    />
                  </label>
                  <label className="field">
                    <span>Lat</span>
                    <input
                      type="text"
                      name="meetingLatitude"
                      value={meetingNoticeData.meetingLatitude}
                      onChange={handleMeetingNoticeChange}
                      placeholder="Latitude"
                    />
                  </label>
                  <label className="field">
                    <span>Long</span>
                    <input
                      type="text"
                      name="meetingLongitude"
                      value={meetingNoticeData.meetingLongitude}
                      onChange={handleMeetingNoticeChange}
                      placeholder="Longitude"
                    />
                  </label>
                </div>
              </section>

              {activePage === 'informalMeeting' || activePage === 'visitMeeting' ? (
                <section className="form-section">
                  <h3>Meeting Participants</h3>
                  <div className="grid-form">
                    <label className="field full-width">
                      <span>Meeting Participants</span>
                      <div className="repeatable-group">
                        {meetingNoticeData.informalMeetingParticipants.map((item, index) => (
                          <div className="repeatable-row" key={`informal-participant-${index}`}>
                            <input
                              type="text"
                              value={item.participantName}
                              onChange={(e) =>
                                handleInformalParticipantChange(
                                  index,
                                  'participantName',
                                  e.target.value,
                                )
                              }
                              placeholder="Participant name"
                              required
                            />
                            <select
                              value={item.participantType}
                              onChange={(e) =>
                                handleInformalParticipantChange(
                                  index,
                                  'participantType',
                                  e.target.value,
                                )
                              }
                            >
                              <option value="">From office or outside guest</option>
                              <option value="Office">Office</option>
                              <option value="Outside Guest">Outside Guest</option>
                            </select>
                            <button
                              className="btn btn-secondary btn-inline"
                              type="button"
                              onClick={() => removeInformalParticipant(index)}
                              disabled={meetingNoticeData.informalMeetingParticipants.length === 1}
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                        <button
                          className="btn btn-secondary btn-inline-add"
                          type="button"
                          onClick={addInformalParticipant}
                        >
                          + Add more
                        </button>
                      </div>
                    </label>
                  </div>
                </section>
              ) : null}

              {activePage === 'meetingNotice' ? (
                <section className="form-section">
                  <h3>Roles</h3>
                  <div className="grid-form">
                  <MeetingParticipantField
                    label="Chaired by"
                    value={meetingNoticeData.chairedBy}
                    onChange={(next) => setMeetingParticipantField('chairedBy', next)}
                    singleSelection
                    namesOnly
                    allowCustomName
                    hideResolvedCount
                  />
                  <MeetingParticipantField
                    label="Secretary / host"
                    value={meetingNoticeData.secretaryHost}
                    onChange={(next) => setMeetingParticipantField('secretaryHost', next)}
                    singleSelection
                    namesOnly
                    allowCustomName
                    hideResolvedCount
                  />
                  <div className="field full-width conducted-by-field">
                    <div className="conducted-by-stack">
                      {meetingNoticeData.meetingConductedBy.map((member, index) => (
                        <article className="conducted-by-card" key={`meeting-conducted-by-${index}`}>
                          <header className="conducted-by-card-head">
                            <span className="conducted-by-index" aria-hidden="true">
                              {index + 1}
                            </span>
                            <span className="conducted-by-card-title">Participant</span>
                            <button
                              className="btn btn-secondary conducted-by-remove"
                              type="button"
                              onClick={() => removeMeetingConductedByMember(index)}
                              disabled={meetingNoticeData.meetingConductedBy.length === 1}
                            >
                              Remove
                            </button>
                          </header>
                          <div className="conducted-by-body">
                            <div className="conducted-by-step">
                              <span className="conducted-by-step-num">1</span>
                              <div className="conducted-by-step-body">
                                <span className="conducted-by-step-label">Name</span>
                                <div className="conducted-by-name-row">
                                  <select
                                    className="conducted-by-select"
                                    value={member.rosterName}
                                    onChange={(e) =>
                                      handleMeetingConductedByMemberChange(
                                        index,
                                        'rosterName',
                                        e.target.value,
                                      )
                                    }
                                    aria-label="Search officer from roster"
                                  >
                                    <option value="">Search roster…</option>
                                    {MEETING_PARTICIPANT_NAMES.map((name) => (
                                      <option key={name} value={name}>
                                        {name}
                                      </option>
                                    ))}
                                  </select>
                                  <input
                                    type="text"
                                    className="conducted-by-text"
                                    value={member.customName}
                                    onChange={(e) =>
                                      handleMeetingConductedByMemberChange(
                                        index,
                                        'customName',
                                        e.target.value,
                                      )
                                    }
                                    placeholder="Not listed? Type full name"
                                    aria-label="Type name if not in roster"
                                  />
                                </div>
                              </div>
                            </div>
                            <div className="conducted-by-step">
                              <span className="conducted-by-step-num">2</span>
                              <div className="conducted-by-step-body">
                                <span className="conducted-by-step-label">Participation</span>
                                <div
                                  className="segment-toggle"
                                  role="group"
                                  aria-label="Participation type"
                                >
                                  <button
                                    type="button"
                                    className={`segment-toggle-btn${
                                      member.participationType === 'Self' ? ' is-active' : ''
                                    }`}
                                    onClick={() =>
                                      handleMeetingConductedByMemberChange(
                                        index,
                                        'participationType',
                                        'Self',
                                      )
                                    }
                                  >
                                    Self
                                  </button>
                                  <button
                                    type="button"
                                    className={`segment-toggle-btn${
                                      member.participationType === 'Representing IGP' ? ' is-active' : ''
                                    }`}
                                    onClick={() =>
                                      handleMeetingConductedByMemberChange(
                                        index,
                                        'participationType',
                                        'Representing IGP',
                                      )
                                    }
                                  >
                                    Representing IGP
                                  </button>
                                </div>
                              </div>
                            </div>
                            <div className="conducted-by-step">
                              <span className="conducted-by-step-num">3</span>
                              <div className="conducted-by-step-body">
                                <span className="conducted-by-step-label">Join mode</span>
                                <div className="segment-toggle" role="group" aria-label="Online or physical">
                                  <button
                                    type="button"
                                    className={`segment-toggle-btn${
                                      member.attendanceMode === 'Online' ? ' is-active' : ''
                                    }`}
                                    onClick={() =>
                                      handleMeetingConductedByMemberChange(
                                        index,
                                        'attendanceMode',
                                        'Online',
                                      )
                                    }
                                  >
                                    Online
                                  </button>
                                  <button
                                    type="button"
                                    className={`segment-toggle-btn${
                                      member.attendanceMode === 'Physical' ? ' is-active' : ''
                                    }`}
                                    onClick={() =>
                                      handleMeetingConductedByMemberChange(
                                        index,
                                        'attendanceMode',
                                        'Physical',
                                      )
                                    }
                                  >
                                    Physical
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                    <button
                      className="btn btn-secondary conducted-by-add"
                      type="button"
                      onClick={addMeetingConductedByMember}
                    >
                      + Add participant
                    </button>
                  </div>
                  <label className="field full-width file-field">
                    <span>Attached presentation / Briefing</span>
                    <input
                      type="file"
                      name="attachedPresentation"
                      onChange={handleMeetingNoticeFileChange}
                      required
                    />
                  </label>
                  </div>
                </section>
              ) : null}

              {activePage === 'meetingNotice' ? (
                <section className="form-section">
                  <h3>Minutes of meeting</h3>
                  <div className="grid-form">
                    <label className="field full-width">
                      <span>Summary notes (optional)</span>
                      <textarea
                        name="meetingMinutes"
                        value={meetingNoticeData.meetingMinutes}
                        onChange={handleMeetingNoticeChange}
                        placeholder="Optional — summary or notes after the meeting"
                        rows={4}
                      />
                    </label>
                    <label className="field full-width file-field">
                      <span>Minutes of meeting attachment</span>
                      <input
                        type="file"
                        name="meetingMinutesAttachment"
                        onChange={handleMeetingNoticeFileChange}
                      />
                    </label>
                  </div>
                </section>
              ) : (
                <section className="form-section">
                  <h3>Attachments</h3>
                  <div className="grid-form">
                    <label className="field full-width">
                      <span>Instructions</span>
                      <textarea
                        name="informalInstructions"
                        value={meetingNoticeData.informalInstructions}
                        onChange={handleMeetingNoticeChange}
                        placeholder="Write instructions"
                        rows={3}
                      />
                    </label>
                    <label className="field full-width file-field">
                      <span>Attach Minutes/Instructions</span>
                      <input
                        type="file"
                        name="informalInstructionsAttachment"
                        onChange={handleMeetingNoticeFileChange}
                      />
                    </label>
                  </div>
                </section>
              )}

              <footer className="form-footer">
                <div className="stats-box">
                  <span>Meeting Id</span>
                  <strong>{meetingNoticeData.meetingNoticeId}</strong>
                </div>
                <div className="actions">
                  <button className="btn btn-primary" type="submit">
                    Submit Meeting
                  </button>
                  {activePage === 'meetingNotice' ? (
                    <button className="btn btn-secondary" type="button" onClick={exportMeetingOrderToWord}>
                      Export Meeting Order to MS Word
                    </button>
                  ) : null}
                  {activePage === 'meetingNotice' ? (
                    <label className="field file-field">
                      <span>Attach signed meeting orders</span>
                      <input
                        type="file"
                        name="signedMeetingOrderAttachment"
                        accept="application/pdf,.pdf"
                        onChange={handleMeetingNoticeFileChange}
                      />
                    </label>
                  ) : null}
                  <button className="btn btn-secondary" type="button" onClick={resetMeetingNoticeForm}>
                    Reset Form
                  </button>
                </div>
              </footer>
            </form>

            {submittedMeetingNoticeData && (
              <section className="submitted">
                <h2>Submitted Meeting Preview</h2>
                <pre>{JSON.stringify(submittedMeetingNoticeData, null, 2)}</pre>
              </section>
            )}
          </section>
        ) : (
          <section className="report-layout">
            <header className="app-header">
              <div>
                <p className="eyebrow">Reporting Dashboard</p>
                <h1>Event Intelligence Overview</h1>
                <p className="muted">
                  Demo analytics for command teams with dummy event data.
                </p>
              </div>
            </header>

            <section className="filter-card">
              <h3>Filters</h3>
              <div className="filter-grid">
                <label className="field">
                  <span>District</span>
                  <select
                    name="district"
                    value={reportFilters.district}
                    onChange={handleFilterChange}
                  >
                    {reportOptions.districts.map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>Status</span>
                  <select
                    name="status"
                    value={reportFilters.status}
                    onChange={handleFilterChange}
                  >
                    {reportOptions.statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>Risk Level</span>
                  <select
                    name="riskLevel"
                    value={reportFilters.riskLevel}
                    onChange={handleFilterChange}
                  >
                    {reportOptions.risks.map((risk) => (
                      <option key={risk} value={risk}>
                        {risk}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>Event Type</span>
                  <select
                    name="eventType"
                    value={reportFilters.eventType}
                    onChange={handleFilterChange}
                  >
                    {reportOptions.eventTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </section>

            <div className="metric-grid">
              <article className="metric-card">
                <span>Total Events</span>
                <strong>{reportData.totalEvents}</strong>
              </article>
              <article className="metric-card">
                <span>Approved</span>
                <strong>{reportData.approvedEvents}</strong>
              </article>
              <article className="metric-card">
                <span>Pending</span>
                <strong>{reportData.pendingEvents}</strong>
              </article>
              <article className="metric-card">
                <span>Escalated</span>
                <strong>{reportData.escalatedEvents}</strong>
              </article>
              <article className="metric-card">
                <span>Total Foreigners</span>
                <strong>{reportData.foreignersTotal}</strong>
              </article>
            </div>

            <section className="chart-card">
              <h3>Event Type Distribution</h3>
              <div className="bar-list">
                {reportData.eventTypeSeries.map((item) => (
                  <div className="bar-row" key={item.type}>
                    <span className="bar-label">{item.type}</span>
                    <div className="bar-track">
                      <span className="bar-fill" style={{ width: `${item.width}%` }} />
                    </div>
                    <span className="bar-value">
                      {item.count} ({item.percent}%)
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="table-card">
              <h3>Recent Events (Dummy Data)</h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Event ID</th>
                      <th>District</th>
                      <th>Type</th>
                      <th>User Type</th>
                      <th>Start</th>
                      <th>Status</th>
                      <th>Risk</th>
                      <th>Document</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEvents.length > 0 ? (
                      filteredEvents.map((event) => (
                        <tr key={event.id}>
                          <td>{event.id}</td>
                          <td>{event.district}</td>
                          <td>{event.eventType}</td>
                          <td>{event.userType}</td>
                          <td>{event.startDateTime.replace('T', ' ')}</td>
                          <td>{event.status}</td>
                          <td>{event.riskLevel}</td>
                          <td>{event.documentType}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={8}>No events match selected filters.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </section>
        )}
      </section>
    </main>
  )
}

export default App
