# Database Schema Documentation

## Collections and Relationships

### 1. Users
Primary collection for authentication and authorization.

| Field | Type | Required | Unique | Description |
|-------|------|----------|--------|-------------|
| _id | ObjectId | Yes | - | MongoDB Document ID |
| email | String | Yes | Yes | User email address |
| password | String | Yes | - | Hashed password |
| role | String | Yes | - | 'donor', 'recipient', or 'admin' |
| isVerified | Boolean | - | - | Verification status |
| createdAt | Date | - | - | Account creation date |
| updatedAt | Date | - | - | Last update date |

### 2. Donors
Profile information for food donors.

| Field | Type | Required | Ref | Description |
|-------|------|----------|-----|-------------|
| _id | ObjectId | Yes | - | Document ID |
| user | ObjectId | Yes | User | Reference to user |
| name | String | Yes | - | Donor's name |
| phone | String | Yes | - | Contact phone |
| organization | String | - | - | Organization name |
| address | String | - | - | Physical address |
| profileImage | String | - | - | Image URL |
| createdAt | Date | - | - | Profile creation date |
| updatedAt | Date | - | - | Last update date |

### 3. RecipientOrganizations
Profile information for recipient organizations.

| Field | Type | Required | Ref | Description |
|-------|------|----------|-----|-------------|
| _id | ObjectId | Yes | - | Document ID |
| user | ObjectId | Yes | User | Reference to user |
| organizationName | String | Yes | - | Organization name |
| phone | String | Yes | - | Contact phone |
| address | String | Yes | - | Physical address |
| description | String | - | - | Organization description |
| type | String | Yes | - | 'charity', 'nonprofit', 'soup_kitchen', 'other' |
| verificationDocument | String | - | - | Document URL |
| isVerified | Boolean | - | - | Admin verification status |
| verifiedBy | ObjectId | - | Admin | Admin who verified |
| verifiedAt | Date | - | - | Verification date |
| createdAt | Date | - | - | Profile creation date |
| updatedAt | Date | - | - | Last update date |

### 4. FoodCategories
Food categories for donations.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| _id | ObjectId | Yes | Document ID |
| name | String | Yes | Category name |
| icon | String | - | Emoji/icon |
| description | String | - | Category description |
| createdAt | Date | - | Creation date |
| updatedAt | Date | - | Update date |

**Default Categories:**
1. Cooked Food
2. Fruits
3. Vegetables
4. Packaged Food
5. Bakery Items
6. Dairy Products
7. Groceries
8. Other Edible Food

### 5. FoodDonations
Food donation listings.

| Field | Type | Required | Ref | Description |
|-------|------|----------|-----|-------------|
| _id | ObjectId | Yes | - | Document ID |
| donationId | String | Yes | - | Unique donation ID |
| donor | ObjectId | Yes | Donor | Donation owner |
| category | ObjectId | Yes | FoodCategory | Food category |
| foodName | String | Yes | - | Food name |
| description | String | - | - | Food description |
| quantity | Number | Yes | - | Quantity value |
| unit | String | Yes | - | 'servings', 'kg', 'grams', 'pieces', 'boxes', 'other' |
| preparationDate | Date | Yes | - | When prepared |
| preparationTime | String | Yes | - | Preparation time |
| expiryDate | Date | Yes | - | Expiration date |
| bestBefore | Date | - | - | Best before date |
| pickupLocation | Object | Yes | - | Pickup address, lat, lng |
| availableFrom | Date | Yes | - | Available from |
| availableTo | Date | Yes | - | Available until |
| status | String | Yes | - | Status enum |
| images | [String] | - | - | Image URLs |
| notes | String | - | - | Additional notes |
| totalRequests | Number | - | - | Request count |
| createdAt | Date | - | - | Creation date |
| updatedAt | Date | - | - | Update date |

**Status Values:**
- Available
- Requested
- Approved
- Pickup Scheduled
- Collected
- Completed
- Rejected
- Expired
- Cancelled

### 6. DonationRequests
Donation requests from recipients.

| Field | Type | Required | Ref | Description |
|-------|------|----------|-----|-------------|
| _id | ObjectId | Yes | - | Document ID |
| request | ObjectId | Yes | FoodDonation | Donation being requested |
| requester | ObjectId | Yes | RecipientOrganization | Requester org |
| requestedQuantity | Number | Yes | - | Requested quantity |
| status | String | Yes | - | Status enum |
| requesterMessage | String | - | - | Requester message |
| donorResponseMessage | String | - | - | Donor response |
| pickupScheduledAt | Date | - | - | Scheduled pickup time |
| pickupLocation | String | - | - | Pickup location |
| collectedAt | Date | - | - | Collection timestamp |
| createdAt | Date | - | - | Creation date |
| updatedAt | Date | - | - | Update date |

**Status Values:**
- Pending
- Approved
- Rejected
- Pickup Scheduled
- Collected
- Completed
- Cancelled

### 7. PickupSchedules
Pickup scheduling information.

| Field | Type | Required | Ref | Description |
|-------|------|----------|-----|-------------|
| _id | ObjectId | Yes | - | Document ID |
| donation | ObjectId | Yes | FoodDonation | Donation being picked up |
| request | ObjectId | Yes | DonationRequest | Associated request |
| scheduledFor | Date | Yes | - | Scheduled pickup time |
| donorConfirmed | Boolean | - | - | Donor confirmation |
| recipientConfirmed | Boolean | - | - | Recipient confirmation |
| status | String | Yes | - | Status enum |
| notes | String | - | - | Additional notes |
| completedAt | Date | - | - | Completion date |
| createdAt | Date | - | - | Creation date |
| updatedAt | Date | - | - | Update date |

**Status Values:**
- Scheduled
- Confirmed
- Completed
- Cancelled
- Rescheduled

### 8. DonationHistory
Historical record of completed donations.

| Field | Type | Required | Ref | Description |
|-------|------|----------|-----|-------------|
| _id | ObjectId | Yes | - | Document ID |
| donation | ObjectId | Yes | FoodDonation | Original donation |
| request | ObjectId | Yes | DonationRequest | Associated request |
| pickup | ObjectId | Yes | PickupSchedule | Pickup schedule |
| donor | ObjectId | Yes | Donor | Donor who donated |
| recipient | ObjectId | Yes | RecipientOrganization | Recipient who collected |
| quantityTransferred | Number | Yes | - | Quantity transferred |
| unit | String | Yes | - | Unit of measurement |
| status | String | Yes | - | 'completed' or 'cancelled' |
| donatedAt | Date | Yes | - | Donation date |
| collectedAt | Date | Yes | - | Collection date |
| donationId | String | Yes | - | Donation ID reference |
| createdAt | Date | - | - | Record creation |
| updatedAt | Date | - | - | Last update |

### 9. Complaints
User complaints and resolutions.

| Field | Type | Required | Ref | Description |
|-------|------|----------|-----|-------------|
| _id | ObjectId | Yes | - | Document ID |
| reporter | ObjectId | Yes | User/Donor/Recipient | Reporter reference |
| reporterModel | String | Yes | - | Reporter model |
| reported | ObjectId | Yes | User/Donor/Recipient | Reported user |
| reportedModel | String | Yes | - | Reported model |
| complaintType | String | Yes | - | Type of complaint |
| subject | String | Yes | - | Complaint subject |
| description | String | Yes | - | Detailed description |
| relatedDonation | ObjectId | - | FoodDonation | Related donation |
| status | String | Yes | - | 'pending', 'in_review', 'resolved', 'dismissed' |
| adminNotes | String | - | - | Admin notes |
| resolvedBy | ObjectId | - | Admin | Resolving admin |
| resolvedAt | Date | - | - | Resolution date |
| createdAt | Date | - | - | Creation date |
| updatedAt | Date | - | - | Update date |

### 10. Notifications
In-app notifications.

| Field | Type | Required | Ref | Description |
|-------|------|----------|-----|-------------|
| _id | ObjectId | Yes | - | Document ID |
| recipient | ObjectId | Yes | User/Donor/Recipient | Recipient reference |
| recipientModel | String | Yes | - | Recipient model |
| title | String | Yes | - | Notification title |
| message | String | Yes | - | Notification message |
| type | String | Yes | - | Notification type |
| relatedItem | ObjectId | - | Various | Related item |
| relatedItemModel | String | - | - | Related item model |
| isRead | Boolean | - | - | Read status |
| readAt | Date | - | - | Read timestamp |
| createdAt | Date | - | - | Creation date |
| updatedAt | Date | - | - | Update date |

### 11. Admin
Administrator profiles.

| Field | Type | Required | Ref | Description |
|-------|------|----------|-----|-------------|
| _id | ObjectId | Yes | - | Document ID |
| user | ObjectId | Yes | User | Reference to user |
| firstName | String | Yes | - | Admin first name |
| lastName | String | Yes | - | Admin last name |
| role | String | - | - | Admin role |
| permissions | Object | - | - | Permission flags |
| createdAt | Date | - | - | Creation date |
| updatedAt | Date | - | - | Update date |

### 12. FoodSafetyChecks
Food safety verification records.

| Field | Type | Required | Ref | Description |
|-------|------|----------|-----|-------------|
| _id | ObjectId | Yes | - | Document ID |
| donation | ObjectId | Yes | FoodDonation | Associated donation |
| checkedBy | ObjectId | Yes | Admin/Donor | Checker reference |
| checkerModel | String | Yes | - | Checker model |
| preparationMethod | String | - | - | Prep method details |
| storageConditions | String | - | - | Storage conditions |
| temperature | String | - | - | Temperature info |
| isHazardous | Boolean | - | - | Hazardous flag |
| isSafeToRedistribute | Boolean | - | - | Safety status |
| safetyNotes | String | - | - | Safety notes |
| checkedAt | Date | - | - | Check timestamp |
| createdAt | Date | - | - | Creation date |
| updatedAt | Date | - | - | Update date |

## Indexes

```javascript
// Users
{ email: 1 }  // Unique email index

// Donors
{ user: 1 }  // Unique user reference

// RecipientOrganizations
{ user: 1 }  // Unique user reference

// FoodDonations
{ donationId: 1 }  // Unique donation ID
{ status: 1, expiryDate: 1 }  // For finding available donations
{ donor: 1, createdAt: -1 }  // For donor's donations

// DonationRequests
{ request: 1, status: 1 }  // Partial index for active requests
{ requester: 1, createdAt: -1 }  // For user's requests

// PickupSchedules
{ donation: 1, request: 1 }  // Compound index
```

## Validation Rules

### FoodDonations Validation
- `quantity`: Must be greater than 0
- `availableFrom`: Must be before `availableTo`
- `expiryDate`: Must not be in the past
- `preparationDate`: Must be valid date

### DonationRequests Validation
- `requestedQuantity`: Must not exceed donation quantity
- Only one active request per donation

### User Validation
- `email`: Must be valid email format
- `password`: Minimum 6 characters
- `role`: Must be 'donor', 'recipient', or 'admin'