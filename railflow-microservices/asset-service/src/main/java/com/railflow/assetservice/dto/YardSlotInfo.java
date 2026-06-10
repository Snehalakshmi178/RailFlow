package com.railflow.assetservice.dto;

/**
 * Lightweight projection of operations-service's YardSlot for asset-service
 * to display where wagons/locomotives are currently parked.
 */
public class YardSlotInfo {

    private Long slotId;
    private Long yardId;
    private String trackNumber;
    private int position;

    public YardSlotInfo() {}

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

	public YardSlotInfo(Long slotId, Long yardId, String trackNumber, int position) {
		super();
		this.slotId = slotId;
		this.yardId = yardId;
		this.trackNumber = trackNumber;
		this.position = position;
	}

   
}
