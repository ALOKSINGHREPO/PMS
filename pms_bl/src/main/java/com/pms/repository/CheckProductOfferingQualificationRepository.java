package com.pms.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
public interface CheckProductOfferingQualificationRepository {
	
	
	
	@Transactional(rollbackFor = Exception.class)
	@Modifying
	@Query(value="update check_product_offering_qualification_details cos set cos.RESP_DATA=?,cos.STATE=? where cos.ID=?",nativeQuery = true)
	Integer updateRespData(String RESP_DATA,String STATE,Long ID);
	
	@Transactional(rollbackFor = Exception.class)
	@Modifying
	@Query(value="update check_product_offering_qualification_details cos set cos.RESP_DATA=?,cos.UPDATE_DATE=?,cos.STATE=? where cos.ID=?",nativeQuery = true)
	Integer updateRespDataAndUpdateDate(String RESP_DATA,String UPDATE_DATE,String STATE,Long ID);

	void deleteById(Long id);
}
