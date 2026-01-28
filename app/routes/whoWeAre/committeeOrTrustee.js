const express = require('express');
const router = express.Router();
const { CommitteeOrTrustee } = require('../../controller');
const { imageConversionMiddlewareMultiple } = require('../../middlewares/upload');
const { verifyAdmin, verifyToken } = require('../../middlewares/jwtAuth');

// Route for creating a committee or trustee entry
router.post('/', verifyToken, verifyAdmin, imageConversionMiddlewareMultiple, CommitteeOrTrustee.createCommitteeOrTrustee);

// Route for updating a committee or trustee entry
router.put('/:id', verifyToken, verifyAdmin, imageConversionMiddlewareMultiple, CommitteeOrTrustee.updateCommitteeOrTrustee);

router.get('/member', CommitteeOrTrustee.getCommitteeOrTrusteeByType);

// Route for getting all committee or trustee details
router.get('/allCommitteeOrTrustee', CommitteeOrTrustee.getAllCommitteeOrTrustees);

// Route for getting a single committee or trustee detail by ID
router.get('/:id', CommitteeOrTrustee.getCommitteeOrTrusteeById);

// Route for deleting a committee or trustee entry
router.delete('/:id', verifyToken, verifyAdmin, CommitteeOrTrustee.deleteCommitteeOrTrustee);

// Route for getting committee or trustee details by type


module.exports = router;
