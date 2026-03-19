require('dotenv').config()
const mongoose = require('mongoose')
const User = require('./models/User')
const Project = require('./models/Project')
const Invoice = require('./models/Invoice')
const Conversation = require('./models/Conversation')
const Message = require('./models/Message')

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/editpro')
  console.log('Connected to MongoDB')

  // Clear existing
  await Promise.all([
    User.deleteMany({}),
    Project.deleteMany({}),
    Invoice.deleteMany({}),
    Conversation.deleteMany({}),
    Message.deleteMany({})
  ])
  console.log('Cleared existing data')

  // Create admin
  const admin = await User.create({
    name: 'SEAL TEAM STUDIOS Admin',
    email: 'admin@demo.com',
    password: 'admin1234',
    role: 'admin',
    business: 'SEAL TEAM STUDIOS'
  })

  // Create demo client
  const client = await User.create({
    name: 'Sarah Mitchell',
    email: 'client@demo.com',
    password: 'demo1234',
    role: 'client',
    business: 'Sarah Mitchell Photography',
    plan: 'studio'
  })

  // Create demo tasker
  const tasker = await User.create({
    name: 'Alex Rodriguez',
    email: 'tasker@demo.com',
    password: 'tasker1234',
    role: 'tasker',
    business: 'Professional Editing Studio',
    phone: '+1 (555) 123-4567',
    website: 'www.alexrodriguez.com'
  })

  // Create sample projects
  const projects = await Project.insertMany([
    {
      client: client._id,
      title: 'Smith-Jones Wedding — June 2025',
      type: 'photo',
      service: 'wedding',
      status: 'in-progress',
      workflowStatus: 'tasker-applications',
      progress: 0,
      fileCount: 487,
      deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      styleGuide: 'Warm, film-inspired tones. Lifted shadows. Reference: Jose Villa, Jose Photographer.',
      clientNotes: 'Please prioritise the ceremony and golden hour portraits.',
      pricing: { model: 'per-image', amount: 243.50, currency: 'USD' },
      revisionsAllowed: 2,
      messages: [
        { senderName: 'Sarah Mitchell', senderRole: 'client', text: 'Hi! Can you make sure the skin tones are very natural? My clients are quite fair-skinned.' },
        { senderName: 'EditPro Admin', senderRole: 'admin', text: 'Absolutely — I\'ll keep skin tones natural and warm. I\'ll send you a preview batch first.' }
      ]
    },
    {
      client: client._id,
      title: 'Headshots — Acme Corp Q2',
      type: 'photo',
      service: 'portrait',
      status: 'review',
      workflowStatus: 'tasker-assigned',
      progress: 50,
      fileCount: 34,
      assignedTasker: tasker._id,
      styleGuide: 'Clean, corporate. White background. Minimal retouching.',
      pricing: { model: 'per-image', amount: 68, currency: 'USD' },
      revisionsAllowed: 1,
      deliveredAt: new Date(),
      downloadExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    },
    {
      client: client._id,
      title: 'Product Launch — Summer Collection',
      type: 'photo',
      service: 'product',
      status: 'received',
      workflowStatus: 'pending-admin-review',
      progress: 0,
      fileCount: 120,
      priority: 'rush',
      deadline: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      pricing: { model: 'per-image', amount: 180, currency: 'USD' },
      revisionsAllowed: 1
    }
  ])

  // Create sample invoices
  await Promise.all([
    Invoice.create({
      invoiceNumber: 'INV-0001',
      client: client._id,
      project: projects[1]._id,
      status: 'paid',
      items: [{ description: '34 portrait retouches', quantity: 34, unitPrice: 2, total: 68 }],
      taxRate: 0,
      dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      paidAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
    }),
    Invoice.create({
      invoiceNumber: 'INV-0002',
      client: client._id,
      project: projects[0]._id,
      status: 'sent',
      items: [{ description: '487 wedding photo edits', quantity: 487, unitPrice: 0.50, total: 243.50 }],
      taxRate: 0,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    })
  ])

  // Create sample conversations and messages
  // Client-Admin conversation for Project 1
  const conv1 = await Conversation.create({
    project: projects[0]._id,
    participants: [client._id, admin._id],
    type: 'client-admin',
    title: `Project: ${projects[0].title} - Client & Admin Chat`,
    description: 'Client and Admin conversation for wedding project',
    createdBy: client._id,
  })

  const messages1 = await Message.insertMany([
    {
      conversation: conv1._id,
      sender: client._id,
      content: 'Hi! I have 487 wedding photos from the Smith-Jones wedding. Can you start editing these?',
      readBy: [{ user: client._id, readAt: new Date() }, { user: admin._id, readAt: new Date() }],
    },
    {
      conversation: conv1._id,
      sender: admin._id,
      content: 'Absolutely! We can start right away. Can you please upload all the files? I\'ll assign our best editor to your project.',
      readBy: [{ user: admin._id, readAt: new Date() }, { user: client._id, readAt: new Date() }],
    },
    {
      conversation: conv1._id,
      sender: client._id,
      content: 'Perfect! I\'ve uploaded all the files. Please make sure the skin tones are very natural - my clients are quite fair-skinned.',
      readBy: [{ user: client._id, readAt: new Date() }, { user: admin._id, readAt: new Date() }],
    },
  ])

  // Update conversation with last message
  await Conversation.findByIdAndUpdate(conv1._id, {
    lastMessage: messages1[2]._id,
    lastMessageAt: new Date(),
    messageCount: 3,
  })

  // Admin-Tasker conversation for Project 2
  const conv2 = await Conversation.create({
    project: projects[1]._id,
    participants: [admin._id, tasker._id],
    type: 'admin-tasker',
    title: `Project: ${projects[1].title} - Admin & Tasker Chat`,
    description: 'Admin and Tasker conversation for headshots project',
    createdBy: admin._id,
  })

  const messages2 = await Message.insertMany([
    {
      conversation: conv2._id,
      sender: admin._id,
      content: 'Hey Alex! We\'ve assigned you the Acme Corp headshots project. There are 34 portraits that need retouching for a corporate client.',
      readBy: [{ user: admin._id, readAt: new Date() }, { user: tasker._id, readAt: new Date() }],
    },
    {
      conversation: conv2._id,
      sender: tasker._id,
      content: 'Great! I\'ve received the files. I\'ll start working on them right away. Should be done within 2 days.',
      readBy: [{ user: tasker._id, readAt: new Date() }, { user: admin._id, readAt: new Date() }],
    },
    {
      conversation: conv2._id,
      sender: admin._id,
      content: 'Perfect! Remember - clean style, white background, minimal retouching. The client is very particular about natural appearance.',
      readBy: [{ user: admin._id, readAt: new Date() }, { user: tasker._id, readAt: new Date() }],
    },
  ])

  // Update conversation with last message
  await Conversation.findByIdAndUpdate(conv2._id, {
    lastMessage: messages2[2]._id,
    lastMessageAt: new Date(),
    messageCount: 3,
  })

  // Client-Admin conversation for Project 3
  const conv3 = await Conversation.create({
    project: projects[2]._id,
    participants: [client._id, admin._id],
    type: 'client-admin',
    title: `Project: ${projects[2].title} - Client & Admin Chat`,
    description: 'Client and Admin conversation for product project',
    createdBy: client._id,
  })

  const messages3 = await Message.insertMany([
    {
      conversation: conv3._id,
      sender: client._id,
      content: 'Hi! This is rush - I need 120 product shots edited for our summer collection launch by tomorrow. Can you handle this?',
      readBy: [{ user: client._id, readAt: new Date() }],
    },
    {
      conversation: conv3._id,
      sender: admin._id,
      content: 'I see the rush priority. We can do this, but we\'ll need to get you paired with one of our fastest editors. Let me review your files and get back to you with a timeline.',
      readBy: [{ user: admin._id, readAt: new Date() }],
    },
  ])

  // Update conversation with last message
  await Conversation.findByIdAndUpdate(conv3._id, {
    lastMessage: messages3[1]._id,
    lastMessageAt: new Date(),
    messageCount: 2,
  })

  console.log('✅ Seed complete!')
  console.log('   Admin:  admin@demo.com / admin1234')
  console.log('   Client: client@demo.com / demo1234')
  console.log('   Tasker: tasker@demo.com / tasker1234')
  mongoose.disconnect()
}

seed().catch(err => { console.error(err); mongoose.disconnect() })
