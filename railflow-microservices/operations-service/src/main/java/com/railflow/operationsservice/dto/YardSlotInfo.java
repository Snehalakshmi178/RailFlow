package com.railflow.operationsservice.dto;

/**
 * Lightweight projection of a YardSlot for asset-service Feign callers.
 *
 * <p>Contract mirror of asset-service's {@code YardSlotInfo}.</p>
 */
public class YardSlotInfo {

    private Long slotId;
    private Long yardId;
    private String trackNumber;
    private int position;

    public YardSlotInfo() {}

	public YardSlotInfo(Long slotId, Long yardId, String trackNumber, int position) {
		super();
		this.slotId = slotId;
		this.yardId = yardId;
		this.trackNumber = trackNumber;
		this.position = position;
	}

	public Long getSlotId() {
		return slotId;
	}

	public void setSlotId(Long slotId) {
		this.slotId = slotId;
	}

	public Long getYardId() {
		return yardId;
	}

	public void setYardId(Long yardId) {
		this.yardId = yardId;
	}

	public String getTrackNumber() {
		return trackNumber;
	}

	public void setTrackNumber(String trackNumber) {
		this.trackNumber = trackNumber;
	}

	public int getPosition() {
		return position;
	}

	public void setPosition(int position) {
		this.position = position;
	}

    
}
