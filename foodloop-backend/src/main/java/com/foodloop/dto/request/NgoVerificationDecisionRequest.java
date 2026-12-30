package com.foodloop.dto.request;

import com.foodloop.enums.VerificationStatus;

public class NgoVerificationDecisionRequest {

    private Boolean approved;
    private VerificationStatus status;
    private String remarks;

    public Boolean getApproved() { return approved; }
    public void setApproved(Boolean approved) { this.approved = approved; }

    public VerificationStatus getStatus() { return status; }
    public void setStatus(VerificationStatus status) { this.status = status; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }

    public boolean resolveApproved() {
        if (approved != null) return approved;
        if (status != null) return status == VerificationStatus.APPROVED;
        return true;
    }
}
