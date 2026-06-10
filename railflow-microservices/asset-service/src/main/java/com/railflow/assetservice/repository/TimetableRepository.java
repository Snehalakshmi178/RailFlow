package com.railflow.assetservice.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.railflow.assetservice.dto.TrainMonthlyDetail;
import com.railflow.assetservice.enums.TimetableStatus;
import com.railflow.assetservice.model.Timetable;

@Repository
public interface TimetableRepository extends JpaRepository<Timetable, Long> {
    List<Timetable> findByTrainId(Long trainId);
    List<Timetable> findByStatus(TimetableStatus status);
    
   
    List<Timetable>findByTrain_OriginIgnoreCaseAndTrain_DestinationIgnoreCaseAndStatus(String origin,String destination,TimetableStatus status);
    
    @Query(value="""
    		select t.id as id,t.train_id as trainId,t.path_code as 
                    pathCode,t.departure_time as departureTime,t.arrival_time as arrivalTime,
                    t.status as status, count(*) over(partition by t.train_id) as totalTrips,
                    row_number() over(partition by t.train_id order by t.departure_time) as tripSequence 
                    from timetable t where t.departure_time>:startDate and t.departure_time<:endDate  
                    order by t.train_id,t.departure_time
                    """,nativeQuery=true)
    List<TrainMonthlyDetail> timetableRepository(@Param("startDate") LocalDateTime start,@Param("endDate") LocalDateTime end);
}
