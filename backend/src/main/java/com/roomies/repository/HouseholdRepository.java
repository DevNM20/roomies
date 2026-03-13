package com.roomies.repository;

import com.roomies.model.Household;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface HouseholdRepository extends JpaRepository<Household, Long> {
    Optional<Household> findByInviteCode(String inviteCode);
}
