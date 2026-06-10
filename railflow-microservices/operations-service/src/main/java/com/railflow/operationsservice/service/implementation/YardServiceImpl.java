package com.railflow.operationsservice.service.implementation;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.railflow.operationsservice.dto.YardRequest;
import com.railflow.operationsservice.dto.YardResponse;
import com.railflow.operationsservice.exception.EntityAlreadyExistException;
import com.railflow.operationsservice.mapper.YardMapper;
import com.railflow.operationsservice.model.Yard;
import com.railflow.operationsservice.repository.YardRepository;
import com.railflow.operationsservice.service.YardService;

@Service
public class YardServiceImpl implements YardService {

    private final YardRepository yardRepository;
    private final YardMapper yardMapper;

    public YardServiceImpl(YardRepository yardRepository, YardMapper yardMapper) {
        this.yardRepository = yardRepository;
        this.yardMapper = yardMapper;
    }

    @Transactional
    public YardResponse create(YardRequest req, String performedBy) {
        if (yardRepository.existsByName(req.getName())) {
            throw new EntityAlreadyExistException("Yard with name '" + req.getName() + "' already exists");
        }
        Yard yard = yardMapper.toEntity(req);
        yardRepository.save(yard);
        return yardMapper.toResponse(yard);
    }

    @Transactional(readOnly = true)
    public List<YardResponse> getAll() {
        return yardRepository.findAll()
                .stream()
                .map(yardMapper::toResponse)
                .collect(Collectors.toList());
    }
}